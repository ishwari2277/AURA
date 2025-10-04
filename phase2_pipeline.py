import sounddevice as sd
import numpy as np
import wavio
import noisereduce as nr
import soundfile as sf
import whisper
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch
import re
import difflib
import pandas as pd
import json

# -------------------- Preprocessing -------------------- #
def preprocess_command(command):
    """Lowercase, remove punctuation, and strip."""
    command = command.lower().strip()
    command = re.sub(r'[^\w\s]', '', command)
    return command

# -------------------- Load Expanded Dataset -------------------- #
df = pd.read_csv("commands_dataset_expanded.csv")  # Ensure columns: 'command' and 'intent'

# -------------------- FIX: Ensure all commands are strings --------------------
df = df[df['command'].notnull()]           # Remove rows with missing command
df['command'] = df['command'].astype(str)  # Convert all commands to strings
df['command_clean'] = df['command'].apply(preprocess_command)  # Preprocess for matching

# Load intent-action mapping
with open("intents.json") as f:
    intent_actions = json.load(f)

# List of all intents
intents = df['intent'].unique().tolist()

# Prepare few-shot examples: 1 example per intent
examples_text = ""
for intent in intents:
    sample_cmd = df[df['intent'] == intent]['command'].sample(n=1, random_state=42).iloc[0]
    examples_text += f'- "{sample_cmd}" -> {intent}\n'

# -------------------- Phase 1: Voice Recording + Whisper -------------------- #
def record_audio(filename="command.wav", duration=4, fs=16000):
    print("🎤 Speak your command...")
    audio = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype=np.int16)
    sd.wait()
    wavio.write(filename, audio, fs, sampwidth=2)
    print(f"✅ Audio saved as {filename}")
    return filename

def denoise_audio(input_file="command.wav", output_file="clean_command.wav"):
    print("✨ Reducing background noise...")
    data, rate = sf.read(input_file)
    reduced_noise = nr.reduce_noise(y=data, sr=rate)
    sf.write(output_file, reduced_noise, rate)
    print(f"✅ Clean audio saved as {output_file}")
    return output_file

def transcribe_audio(file_path):
    print("🤖 Loading Whisper model (medium for accuracy)...")
    model = whisper.load_model("medium")
    result = model.transcribe(file_path, language="en")
    text = result["text"].strip()
    print("📝 Transcribed Text:", text)
    return text

# -------------------- Phase 2: FLAN-T5 Intent Classification -------------------- #
tokenizer = AutoTokenizer.from_pretrained("google/flan-t5-base")
model_flan = AutoModelForSeq2SeqLM.from_pretrained("google/flan-t5-base")
device = "cuda" if torch.cuda.is_available() else "cpu"
model_flan = model_flan.to(device)

def normalize_intent(pred):
    """Aggressively normalize predicted text and fallback with difflib."""
    pred_clean = pred.upper().replace(" ", "_").replace("-", "_").replace(".", "").strip()
    if pred_clean in intents:
        return pred_clean
    # difflib fallback
    match = difflib.get_close_matches(pred_clean, intents, n=1, cutoff=0.6)
    return match[0] if match else "UNKNOWN"

def classify_intent(command, confidence_threshold=0.8):
    """Classify text command to intent with optional confidence check."""
    command_clean = preprocess_command(command)

    prompt = f"""
You are a voice assistant. Classify the user command into one of the following intents ONLY:

Intents: {intents}

Examples:
{examples_text}

Respond ONLY with the intent label (e.g., SCROLL_DOWN). Do NOT add extra text.

User command: "{command_clean}"
Intent:
"""
    inputs = tokenizer(prompt, return_tensors="pt").to(device)
    outputs = model_flan.generate(
        **inputs,
        max_new_tokens=10,
        output_scores=True,
        return_dict_in_generate=True
    )
    raw_intent = tokenizer.decode(outputs.sequences[0], skip_special_tokens=True).strip()
    intent = normalize_intent(raw_intent)

    # Optional: compute token-level confidence
    scores = outputs.scores
    if scores:
        token_probs = [torch.softmax(s, dim=-1).max().item() for s in scores]
        confidence = float(np.mean(token_probs))
    else:
        confidence = 1.0  # fallback

    # Confidence threshold fallback
    if confidence < confidence_threshold or intent == "UNKNOWN":
        # fallback: find nearest command in CSV using preprocessed commands
        best_match = difflib.get_close_matches(command_clean, df['command_clean'].tolist(), n=1, cutoff=0.6)
        if best_match:
            intent = df.loc[df['command_clean'] == best_match[0], 'intent'].values[0]

    return {"command": command, "intent": intent, "confidence": confidence}

# -------------------- Main Pipeline -------------------- #
if __name__ == "__main__":
    raw_file = record_audio()
    clean_file = denoise_audio(raw_file)
    text = transcribe_audio(clean_file)

    result = classify_intent(text)
    print(f"🎯 Final Result → {json.dumps(result, indent=2)}")

    # Show mapped browser action
    action = intent_actions.get(result['intent'], "UNKNOWN")
    print(f"🔹 Browser Action → {action}")
