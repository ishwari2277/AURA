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
from ws_send import send_intent   # ✅ send results to Chrome extension
import pyttsx3
import threading
import time

# -------------------- Preprocessing -------------------- #
def preprocess_command(command):
    """Lowercase, remove punctuation, and strip."""
    command = command.lower().strip()
    command = re.sub(r'[^\w\s]', '', command)
    return command

# -------------------- Load Dataset -------------------- #
df = pd.read_csv("commands_dataset_expanded.csv")
df = df[df['command'].notnull()]
df['command'] = df['command'].astype(str)
df['command_clean'] = df['command'].apply(preprocess_command)

# Load intents mapping (optional)
with open("intents.json") as f:
    intent_actions = json.load(f)

# All intents
intents = df['intent'].unique().tolist()

# Few-shot examples for FLAN-T5
examples_text = ""
for intent in intents:
    sample_cmd = df[df['intent'] == intent]['command'].sample(n=1, random_state=42).iloc[0]
    examples_text += f'- "{sample_cmd}" -> {intent}\n'

# -------------------- Phase 1: Record + Denoise + Transcribe -------------------- #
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
    print("🤖 Loading Whisper model (tiny for speed)...")
    model = whisper.load_model("tiny")
    
    # Load audio directly using soundfile (no FFmpeg needed)
    audio_data, sample_rate = sf.read(file_path)
    
    # Convert to mono if stereo
    if len(audio_data.shape) > 1:
        audio_data = audio_data.mean(axis=1)
    
    # Resample to 16kHz if needed (Whisper expects 16kHz)
    if sample_rate != 16000:
        from scipy import signal
        num_samples = int(len(audio_data) * 16000 / sample_rate)
        audio_data = signal.resample(audio_data, num_samples)
    
    # Convert to float32 and normalize to [-1, 1]
    audio_data = audio_data.astype(np.float32)
    if audio_data.max() > 1.0 or audio_data.min() < -1.0:
        audio_data = audio_data / max(abs(audio_data.max()), abs(audio_data.min()))
    
    result = model.transcribe(audio_data, language="en", fp16=False)
    text = result["text"].strip()
    print("📝 Transcribed Text:", text)
    return text

# -------------------- Phase 2: FLAN-T5 Intent Classification -------------------- #
tokenizer = AutoTokenizer.from_pretrained("google/flan-t5-base")
model_flan = AutoModelForSeq2SeqLM.from_pretrained("google/flan-t5-base")
device = "cuda" if torch.cuda.is_available() else "cpu"
model_flan = model_flan.to(device)

def normalize_intent(pred):
    """Normalize predicted text and fallback with difflib."""
    pred_clean = pred.upper().replace(" ", "_").replace("-", "_").replace(".", "").strip()
    if pred_clean in intents:
        return pred_clean
    match = difflib.get_close_matches(pred_clean, intents, n=1, cutoff=0.6)
    return match[0] if match else "UNKNOWN"

def classify_intent(command, confidence_threshold=0.8):
    """Classify command using FLAN-T5 with confidence fallback."""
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

    # Token-level confidence
    scores = outputs.scores
    confidence = float(np.mean([torch.softmax(s, dim=-1).max().item() for s in scores])) if scores else 1.0

    # Fallback to nearest dataset command if confidence low
    if confidence < confidence_threshold or intent == "UNKNOWN":
        best_match = difflib.get_close_matches(command_clean, df['command_clean'].tolist(), n=1, cutoff=0.6)
        if best_match:
            intent = df.loc[df['command_clean'] == best_match[0], 'intent'].values[0]

    return {"command": command, "intent": intent, "confidence": confidence}

# -------------------- Helper -------------------- #
def extract_site_from_command(cmd):
    if not cmd: return None
    m = re.search(r'open(?: the)? (.+)', cmd.lower())
    if not m: return None
    site = m.group(1).strip()
    site = re.sub(r'\s+(website|site)$', '', site)
    site = site.replace(" ", "")
    return site

def extract_video_number(cmd):
    """Extract 1st/second/third etc. from command."""
    cmd = cmd.lower()
    number_map = {
        "first": 1, "1st": 1,
        "second": 2, "2nd": 2,
        "third": 3, "3rd": 3,
        "fourth": 4, "4th": 4,
        "fifth": 5, "5th": 5
    }
    for word, num in number_map.items():
        if word in cmd:
            return str(num)
    digits = re.findall(r'\d+', cmd)
    return digits[0] if digits else "1"

# -------------------- Reading Feature (FIXED STOP/RESUME) -------------------- #
try:
    engine = pyttsx3.init()
    engine.setProperty('rate', 160)
except Exception as e:
    print(f"⚠️ TTS engine initialization warning: {e}")
    engine = None

reading_thread = None
stop_reading_flag = False
resume_index = 0
current_text_words = []

def read_text_controlled(words):
    """Read words one by one, checking stop flag between words"""
    global stop_reading_flag, resume_index
    if not engine:
        print("⚠️ TTS engine not available")
        return
    i = resume_index
    while i < len(words):
        if stop_reading_flag:
            resume_index = i
            return
        engine.say(words[i])
        engine.runAndWait()  # Speak word immediately
        if stop_reading_flag:  # Check after word
            resume_index = i + 1
            engine.stop()
            return
        i += 1
    resume_index = 0
    stop_reading_flag = False

def start_reading(text):
    global reading_thread, stop_reading_flag, current_text_words
    stop_reading_flag = False
    current_text_words = text.split()
    reading_thread = threading.Thread(target=read_text_controlled, args=(current_text_words,))
    reading_thread.start()

def stop_reading():
    global stop_reading_flag
    stop_reading_flag = True
    if engine:
        try:
            engine.stop()  # immediately stops current speaking
        except:
            pass

def resume_reading():
    global reading_thread, stop_reading_flag, current_text_words
    if resume_index < len(current_text_words):
        stop_reading_flag = False
        reading_thread = threading.Thread(target=read_text_controlled, args=(current_text_words,))
        reading_thread.start()

# -------------------- Voice Feedback -------------------- #
def speak_response(message):
    """Provide voice feedback to user"""
    if engine:
        try:
            engine.say(message)
            engine.runAndWait()
        except:
            pass
    print(f"🔊 {message}")

# -------------------- Main Pipeline -------------------- #
if __name__ == "__main__":
    print("🎙️ Voice-Based Web Accessibility System")
    print("=" * 60)
    print("Starting continuous voice interaction mode...")
    print("Press Ctrl+C to exit")
    print("=" * 60)
    
    while True:
        try:
            raw_file = record_audio()
            clean_file = denoise_audio(raw_file)
            text = transcribe_audio(clean_file)

            result = classify_intent(text)
            print(f"🎯 Classification → {json.dumps(result, indent=2)}")

            intent_payload = {
                "command": result.get("command", text),
                "intent": result.get("intent", "UNKNOWN"),
                "confidence": float(result.get("confidence", 0.0))
            }

            # -------------------- Robust Fallback for All Commands -------------------- #
            cmd_lower = intent_payload["command"].lower()
            actionable_intents = [
                "SCROLL_DOWN","SCROLL_UP","REFRESH_PAGE","NEW_TAB","CLOSE_TAB","NEXT_TAB","PREVIOUS_TAB",
                "ZOOM_IN","ZOOM_OUT","FULL_SCREEN","EXIT_FULL_SCREEN","READ_SECTION","OPEN_WEBSITE",
                "SEARCH_GOOGLE","SEARCH_YOUTUBE","PLAY_YOUTUBE_VIDEO","STOP_YOUTUBE_VIDEO","RESUME_YOUTUBE_VIDEO",
                "OPEN_FIRST_WEBSITE","OPEN_SECOND_WEBSITE","OPEN_THIRD_WEBSITE","STOP_READING","RESUME_READING",
                "GO_BACK","GO_FORWARD","BOOKMARK_PAGE","OPEN_DOWNLOADS","OPEN_HISTORY",
                "OPEN_GMAIL","OPEN_YOUTUBE","OPEN_GOOGLE","OPEN_DRIVE","OPEN_MAPS","OPEN_CALENDAR",
                "OPEN_NEWS","OPEN_FACEBOOK","OPEN_INSTAGRAM","OPEN_TWITTER","OPEN_LINKEDIN","OPEN_WHATSAPP_WEB"
            ]

            # ✅ Comprehensive command handling with keyword-based fallback
            voice_response = ""
            
            # Reading commands
            if "stop reading" in cmd_lower or ("stop" in cmd_lower and "reading" in cmd_lower):
                stop_reading()
                intent_payload["intent"] = "STOP_READING"
                voice_response = "Stopping reading"
            elif "resume reading" in cmd_lower or "continue reading" in cmd_lower:
                resume_reading()
                intent_payload["intent"] = "RESUME_READING"
                voice_response = "Resuming reading"
            elif any(phrase in cmd_lower for phrase in ["read this", "read the", "read page", "start reading", "read aloud", "read section"]):
                start_reading(intent_payload["command"])
                intent_payload["intent"] = "READ_SECTION"
                voice_response = "Reading page"
    
    # Navigation commands
    elif any(phrase in cmd_lower for phrase in ["go back", "back page", "previous page", "navigate back"]):
        intent_payload["intent"] = "GO_BACK"
    elif any(phrase in cmd_lower for phrase in ["go forward", "forward page", "navigate forward", "move ahead"]):
        intent_payload["intent"] = "GO_FORWARD"
    elif any(phrase in cmd_lower for phrase in ["scroll down", "move down", "page down"]):
        intent_payload["intent"] = "SCROLL_DOWN"
    elif any(phrase in cmd_lower for phrase in ["scroll up", "move up", "page up"]):
        intent_payload["intent"] = "SCROLL_UP"
    
    # Tab commands
    elif any(phrase in cmd_lower for phrase in ["new tab", "open tab", "create tab"]):
        intent_payload["intent"] = "NEW_TAB"
    elif any(phrase in cmd_lower for phrase in ["close tab", "close this tab"]):
        intent_payload["intent"] = "CLOSE_TAB"
    elif any(phrase in cmd_lower for phrase in ["next tab", "switch tab", "tab right"]):
        intent_payload["intent"] = "NEXT_TAB"
    elif any(phrase in cmd_lower for phrase in ["previous tab", "tab left", "back tab"]):
        intent_payload["intent"] = "PREVIOUS_TAB"
    
    # YouTube video commands
    elif "play" in cmd_lower and "video" in cmd_lower:
        intent_payload["intent"] = "PLAY_YOUTUBE_VIDEO"
        intent_payload["parameter"] = extract_video_number(cmd_lower)
    elif any(phrase in cmd_lower for phrase in ["stop video", "pause video", "pause playback"]):
        intent_payload["intent"] = "STOP_YOUTUBE_VIDEO"
    elif any(phrase in cmd_lower for phrase in ["resume video", "continue video", "play video", "resume playback"]):
        intent_payload["intent"] = "RESUME_YOUTUBE_VIDEO"
    
    # Search result navigation
    elif "open first" in cmd_lower or "first website" in cmd_lower or "first result" in cmd_lower:
        intent_payload["intent"] = "OPEN_FIRST_WEBSITE"
    elif "open second" in cmd_lower or "second website" in cmd_lower or "second result" in cmd_lower:
        intent_payload["intent"] = "OPEN_SECOND_WEBSITE"
    elif "open third" in cmd_lower or "third website" in cmd_lower or "third result" in cmd_lower:
        intent_payload["intent"] = "OPEN_THIRD_WEBSITE"
    
    # Page actions
    elif any(phrase in cmd_lower for phrase in ["refresh", "reload page", "reload"]):
        intent_payload["intent"] = "REFRESH_PAGE"
    elif any(phrase in cmd_lower for phrase in ["zoom in", "increase zoom", "bigger"]):
        intent_payload["intent"] = "ZOOM_IN"
    elif any(phrase in cmd_lower for phrase in ["zoom out", "decrease zoom", "smaller"]):
        intent_payload["intent"] = "ZOOM_OUT"
    elif any(phrase in cmd_lower for phrase in ["full screen", "fullscreen", "maximize"]):
        intent_payload["intent"] = "FULL_SCREEN"
    elif any(phrase in cmd_lower for phrase in ["exit full", "exit fullscreen", "minimize"]):
        intent_payload["intent"] = "EXIT_FULL_SCREEN"
    elif any(phrase in cmd_lower for phrase in ["bookmark", "save page", "add bookmark"]):
        intent_payload["intent"] = "BOOKMARK_PAGE"
    
    # Website shortcuts - auto-detect popular sites
    elif any(site in cmd_lower for site in ["gmail", "google mail"]):
        intent_payload["intent"] = "OPEN_GMAIL"
    elif "youtube" in cmd_lower and "search" not in cmd_lower and "open" in cmd_lower:
        intent_payload["intent"] = "OPEN_YOUTUBE"
    elif ("google" in cmd_lower or "google.com" in cmd_lower) and "search" not in cmd_lower:
        intent_payload["intent"] = "OPEN_GOOGLE"
    elif "drive" in cmd_lower or "google drive" in cmd_lower:
        intent_payload["intent"] = "OPEN_DRIVE"
    elif "maps" in cmd_lower or "google maps" in cmd_lower:
        intent_payload["intent"] = "OPEN_MAPS"
    elif "calendar" in cmd_lower:
        intent_payload["intent"] = "OPEN_CALENDAR"
    elif "facebook" in cmd_lower:
        intent_payload["intent"] = "OPEN_FACEBOOK"
    elif "instagram" in cmd_lower:
        intent_payload["intent"] = "OPEN_INSTAGRAM"
    elif "twitter" in cmd_lower:
        intent_payload["intent"] = "OPEN_TWITTER"
    elif "linkedin" in cmd_lower:
        intent_payload["intent"] = "OPEN_LINKEDIN"
    elif "whatsapp" in cmd_lower:
        intent_payload["intent"] = "OPEN_WHATSAPP_WEB"
    
    # Search commands
    elif "search youtube" in cmd_lower or ("youtube" in cmd_lower and "search" in cmd_lower):
        intent_payload["intent"] = "SEARCH_YOUTUBE"
        intent_payload["parameter"] = re.sub(r'(search|youtube|on|for)', '', cmd_lower, flags=re.IGNORECASE).strip()
    elif "search google" in cmd_lower or "google search" in cmd_lower or "search for" in cmd_lower:
        intent_payload["intent"] = "SEARCH_GOOGLE"
        intent_payload["parameter"] = re.sub(r'(search|google|on|for)', '', cmd_lower, flags=re.IGNORECASE).strip()
    
    # Generic website opening
    elif intent_payload["intent"] not in actionable_intents or intent_payload.get("confidence", 1.0) < 0.6:
        site_guess = extract_site_from_command(intent_payload["command"])
        if site_guess:
            intent_payload["intent"] = "OPEN_WEBSITE"
            intent_payload["parameter"] = site_guess
        elif "youtube" in cmd_lower:
            intent_payload["intent"] = "SEARCH_YOUTUBE"
            intent_payload["parameter"] = intent_payload["command"]
        else:
            intent_payload["intent"] = "SEARCH_GOOGLE"
            intent_payload["parameter"] = intent_payload["command"]

    print("➡️ Sending to browser:", intent_payload)
    try:
        send_intent(intent_payload)
        print("✅ Intent sent to local extension.")
    except Exception as e:
        print("❌ Failed to send intent via WS:", e)
