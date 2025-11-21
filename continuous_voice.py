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
from ws_send import send_intent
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

# Load intents mapping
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
    
    # Check if audio has sufficient volume (detect silence)
    audio_level = np.abs(audio).mean()
    if audio_level < 100:  # Threshold for silence
        print("⚠️ No sound detected, skipping...")
        return None
    
    wavio.write(filename, audio, fs, sampwidth=2)
    return filename

def denoise_audio(input_file="command.wav", output_file="clean_command.wav"):
    if input_file is None:
        return None
    data, rate = sf.read(input_file)
    reduced_noise = nr.reduce_noise(y=data, sr=rate)
    sf.write(output_file, reduced_noise, rate)
    return output_file

def transcribe_audio(file_path):
    if file_path is None:
        return ""
    model = whisper.load_model("tiny")
    # Load audio directly without FFmpeg
    import scipy.io.wavfile as wav
    sample_rate, audio_data = wav.read(file_path)
    # Convert to float32 and normalize
    audio_float = audio_data.astype(np.float32) / 32768.0
    # Resample to 16kHz if needed
    if sample_rate != 16000:
        from scipy import signal
        num_samples = int(len(audio_float) * 16000 / sample_rate)
        audio_float = signal.resample(audio_float, num_samples)
    result = model.transcribe(audio_float, language="en")
    text = result["text"].strip()
    print("📝 Transcribed:", text)
    return text

# -------------------- Phase 2: FLAN-T5 Intent Classification -------------------- #
print("🤖 Loading AI models...")
tokenizer = AutoTokenizer.from_pretrained("google/flan-t5-base")
model_flan = AutoModelForSeq2SeqLM.from_pretrained("google/flan-t5-base")
device = "cuda" if torch.cuda.is_available() else "cpu"
model_flan = model_flan.to(device)

def normalize_intent(pred):
    pred_clean = pred.upper().replace(" ", "_").replace("-", "_").replace(".", "").strip()
    if pred_clean in intents:
        return pred_clean
    match = difflib.get_close_matches(pred_clean, intents, n=1, cutoff=0.6)
    return match[0] if match else "UNKNOWN"

def classify_intent(command, confidence_threshold=0.8):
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

    scores = outputs.scores
    confidence = float(np.mean([torch.softmax(s, dim=-1).max().item() for s in scores])) if scores else 1.0

    if confidence < confidence_threshold or intent == "UNKNOWN":
        best_match = difflib.get_close_matches(command_clean, df['command_clean'].tolist(), n=1, cutoff=0.6)
        if best_match:
            intent = df.loc[df['command_clean'] == best_match[0], 'intent'].values[0]

    return {"command": command, "intent": intent, "confidence": confidence}

# -------------------- Helper Functions -------------------- #
def extract_site_from_command(cmd):
    if not cmd: return None
    m = re.search(r'open(?: the)? (.+)', cmd.lower())
    if not m: return None
    site = m.group(1).strip()
    site = re.sub(r'\s+(website|site)$', '', site)
    site = site.replace(" ", "")
    return site

def extract_video_number(cmd):
    cmd = cmd.lower()
    number_map = {
        "first": 1, "1st": 1,
        "second": 2, "2nd": 2,
        "third": 3, "3rd": 3,
        "fourth": 4, "4th": 4,
        "fifth": 5, "5th": 5,
        "sixth": 6, "6th": 6,
        "seventh": 7, "7th": 7,
        "eighth": 8, "8th": 8,
        "ninth": 9, "9th": 9,
        "tenth": 10, "10th": 10
    }
    for word, num in number_map.items():
        if word in cmd:
            return str(num)
    # Extract numeric digits
    digits = re.findall(r'\d+', cmd)
    return digits[0] if digits else "1"

def extract_link_number(cmd):
    """Extract link number from commands like 'open first link', 'open link 3'"""
    cmd = cmd.lower()
    number_map = {
        "first": 1, "1st": 1, "one": 1,
        "second": 2, "2nd": 2, "two": 2,
        "third": 3, "3rd": 3, "three": 3,
        "fourth": 4, "4th": 4, "four": 4,
        "fifth": 5, "5th": 5, "five": 5,
        "sixth": 6, "6th": 6, "six": 6,
        "seventh": 7, "7th": 7, "seven": 7,
        "eighth": 8, "8th": 8, "eight": 8,
        "ninth": 9, "9th": 9, "nine": 9,
        "tenth": 10, "10th": 10, "ten": 10
    }
    for word, num in number_map.items():
        if word in cmd:
            return str(num)
    # Extract numeric digits
    digits = re.findall(r'\d+', cmd)
    return digits[0] if digits else "1"

# -------------------- Voice Feedback -------------------- #
try:
    tts_engine = pyttsx3.init()
    tts_engine.setProperty('rate', 160)
except Exception as e:
    print(f"⚠️ TTS engine initialization warning: {e}")
    tts_engine = None

def speak_response(message):
    """Provide voice feedback to user"""
    if tts_engine:
        try:
            tts_engine.say(message)
            tts_engine.runAndWait()
        except:
            pass
    print(f"🔊 {message}")

# -------------------- Command Processing -------------------- #
def process_command(text):
    """Process voice command and send to browser"""
    
    # Ignore very short or nonsensical transcriptions
    if len(text) < 3:
        print("⚠️ Command too short, ignoring...\n")
        return
    
    # Filter out common Whisper hallucinations
    ignore_phrases = ["thank you", "thanks for watching", "subscribe", "bye", "i'm sorry", 
                      "oh my god", "thank you for watching", "you"]
    if text.lower().strip() in ignore_phrases or len(text.split()) > 20:
        print("⚠️ Invalid command detected, ignoring...\n")
        return
    
    result = classify_intent(text)
    
    intent_payload = {
        "command": result.get("command", text),
        "intent": result.get("intent", "UNKNOWN"),
        "confidence": float(result.get("confidence", 0.0))
    }

    cmd_lower = intent_payload["command"].lower()
    voice_response = ""
    
    # Only process valid commands that match known patterns
    command_matched = False
    
    # Keyword-based intent detection with voice responses
    # Check for stop video first (more specific)
    if "stop video" in cmd_lower or ("stop" in cmd_lower and "video" in cmd_lower):
        intent_payload["intent"] = "STOP_YOUTUBE_VIDEO"
        voice_response = "Stopping video"
        command_matched = True
    # Then check for stop reading (with multiple variations)
    elif any(phrase in cmd_lower for phrase in ["stop reading", "stop read", "stop the reading"]) or \
         ("stop" in cmd_lower and any(word in cmd_lower for word in ["read", "reading"])):
        intent_payload["intent"] = "STOP_READING"
        voice_response = "Stopping reading"
        command_matched = True
    elif cmd_lower.strip() == "stop" and len(text.strip().split()) == 1:
        # Single word "stop" command - stop reading if reading is active
        intent_payload["intent"] = "STOP_READING"
        voice_response = "Stopping"
        command_matched = True
    elif "resume reading" in cmd_lower or ("continue" in cmd_lower and "read" in cmd_lower):
        intent_payload["intent"] = "RESUME_READING"
        voice_response = "Resuming reading"
        command_matched = True
    elif any(phrase in cmd_lower for phrase in ["read this", "read the", "read page", "start reading", "read aloud", "read it"]):
        intent_payload["intent"] = "READ_SECTION"
        voice_response = "Reading page"
        command_matched = True
    elif any(phrase in cmd_lower for phrase in ["go back", "back page"]):
        intent_payload["intent"] = "GO_BACK"
        voice_response = "Going back"
        command_matched = True
    elif any(phrase in cmd_lower for phrase in ["go forward", "forward page"]):
        intent_payload["intent"] = "GO_FORWARD"
        voice_response = "Going forward"
        command_matched = True
    elif "scroll down" in cmd_lower or "move down" in cmd_lower or "page down" in cmd_lower:
        intent_payload["intent"] = "SCROLL_DOWN"
        voice_response = "Scrolling down"
        command_matched = True
    elif "scroll up" in cmd_lower or "move up" in cmd_lower or "page up" in cmd_lower:
        intent_payload["intent"] = "SCROLL_UP"
        voice_response = "Scrolling up"
        command_matched = True
    elif "new tab" in cmd_lower or "open tab" in cmd_lower:
        intent_payload["intent"] = "NEW_TAB"
        voice_response = "Opening new tab"
        command_matched = True
    elif "close tab" in cmd_lower:
        intent_payload["intent"] = "CLOSE_TAB"
        voice_response = "Closing tab"
        command_matched = True
    elif "next tab" in cmd_lower:
        intent_payload["intent"] = "NEXT_TAB"
        voice_response = "Switching to next tab"
        command_matched = True
    elif "previous tab" in cmd_lower:
        intent_payload["intent"] = "PREVIOUS_TAB"
        voice_response = "Switching to previous tab"
        command_matched = True
    elif "play" in cmd_lower and "video" in cmd_lower:
        intent_payload["intent"] = "PLAY_YOUTUBE_VIDEO"
        intent_payload["parameter"] = extract_video_number(cmd_lower)
        voice_response = f"Playing video number {intent_payload['parameter']}"
        command_matched = True
    elif "resume video" in cmd_lower or ("continue" in cmd_lower and "video" in cmd_lower) or ("play" in cmd_lower and "video" in cmd_lower):
        intent_payload["intent"] = "RESUME_YOUTUBE_VIDEO"
        voice_response = "Resuming video"
        command_matched = True
    elif "close browser" in cmd_lower or "exit browser" in cmd_lower or "quit browser" in cmd_lower:
        intent_payload["intent"] = "CLOSE_BROWSER"
        voice_response = "Closing browser"
        command_matched = True
    elif "open" in cmd_lower and ("link" in cmd_lower or "result" in cmd_lower or "website" in cmd_lower):
        # Handle "open first link", "open link 3", "open second result", etc.
        link_num = extract_link_number(cmd_lower)
        link_index = int(link_num)
        if link_index == 1 or "first" in cmd_lower:
            intent_payload["intent"] = "OPEN_FIRST_WEBSITE"
            voice_response = "Opening first link"
        elif link_index == 2 or "second" in cmd_lower:
            intent_payload["intent"] = "OPEN_SECOND_WEBSITE"
            voice_response = "Opening second link"
        elif link_index == 3 or "third" in cmd_lower:
            intent_payload["intent"] = "OPEN_THIRD_WEBSITE"
            voice_response = "Opening third link"
        else:
            # For numbers beyond 3, use OPEN_NTH_WEBSITE
            intent_payload["intent"] = "OPEN_NTH_WEBSITE"
            intent_payload["parameter"] = str(link_index)
            voice_response = f"Opening link number {link_index}"
        command_matched = True
    elif "refresh" in cmd_lower or "reload" in cmd_lower:
        intent_payload["intent"] = "REFRESH_PAGE"
        voice_response = "Refreshing page"
        command_matched = True
    elif "zoom in" in cmd_lower:
        intent_payload["intent"] = "ZOOM_IN"
        voice_response = "Zooming in"
        command_matched = True
    elif "zoom out" in cmd_lower:
        intent_payload["intent"] = "ZOOM_OUT"
        voice_response = "Zooming out"
        command_matched = True
    elif "full screen" in cmd_lower or "fullscreen" in cmd_lower:
        intent_payload["intent"] = "FULL_SCREEN"
        voice_response = "Entering fullscreen"
        command_matched = True
    elif "exit full" in cmd_lower:
        intent_payload["intent"] = "EXIT_FULL_SCREEN"
        voice_response = "Exiting fullscreen"
        command_matched = True
    elif "bookmark" in cmd_lower:
        intent_payload["intent"] = "BOOKMARK_PAGE"
        voice_response = "Bookmarking page"
        command_matched = True
    elif "gmail" in cmd_lower or "open gmail" in cmd_lower:
        intent_payload["intent"] = "OPEN_GMAIL"
        voice_response = "Opening Gmail"
        command_matched = True
    elif ("youtube" in cmd_lower or "open youtube" in cmd_lower) and "search" not in cmd_lower:
        intent_payload["intent"] = "OPEN_YOUTUBE"
        voice_response = "Opening YouTube"
        command_matched = True
    elif "drive" in cmd_lower or "open drive" in cmd_lower:
        intent_payload["intent"] = "OPEN_DRIVE"
        voice_response = "Opening Google Drive"
        command_matched = True
    elif "maps" in cmd_lower or "open maps" in cmd_lower:
        intent_payload["intent"] = "OPEN_MAPS"
        voice_response = "Opening Google Maps"
        command_matched = True
    elif "facebook" in cmd_lower:
        intent_payload["intent"] = "OPEN_FACEBOOK"
        voice_response = "Opening Facebook"
        command_matched = True
    elif "instagram" in cmd_lower:
        intent_payload["intent"] = "OPEN_INSTAGRAM"
        voice_response = "Opening Instagram"
        command_matched = True
    elif "twitter" in cmd_lower:
        intent_payload["intent"] = "OPEN_TWITTER"
        voice_response = "Opening Twitter"
        command_matched = True
    elif "linkedin" in cmd_lower:
        intent_payload["intent"] = "OPEN_LINKEDIN"
        voice_response = "Opening LinkedIn"
        command_matched = True
    elif "whatsapp" in cmd_lower:
        intent_payload["intent"] = "OPEN_WHATSAPP_WEB"
        voice_response = "Opening WhatsApp"
        command_matched = True
    elif "search youtube" in cmd_lower:
        intent_payload["intent"] = "SEARCH_YOUTUBE"
        intent_payload["parameter"] = re.sub(r'(search|youtube|on|for)', '', cmd_lower, flags=re.IGNORECASE).strip()
        voice_response = f"Searching YouTube for {intent_payload['parameter']}"
        command_matched = True
    elif "search google" in cmd_lower or ("search for" in cmd_lower and len(cmd_lower.split()) > 2):
        intent_payload["intent"] = "SEARCH_GOOGLE"
        intent_payload["parameter"] = re.sub(r'(search|google|on|for)', '', cmd_lower, flags=re.IGNORECASE).strip()
        voice_response = f"Searching Google for {intent_payload['parameter']}"
        command_matched = True
    elif "open" in cmd_lower and len(cmd_lower.split()) >= 2:
        # Generic website opening
        site_guess = extract_site_from_command(intent_payload["command"])
        if site_guess:
            intent_payload["intent"] = "OPEN_WEBSITE"
            intent_payload["parameter"] = site_guess
            voice_response = f"Opening {site_guess}"
            command_matched = True
    
    # If no command matched, ignore it
    if not command_matched:
        print(f"⚠️ No valid command recognized in: '{text}'\n")
        print("💡 Try saying: 'open gmail', 'scroll down', 'search youtube for music', etc.\n")
        return

    print(f"🎯 Intent: {intent_payload['intent']}")
    if voice_response:
        speak_response(voice_response)
    
    # Special debug logging for stop commands
    if "STOP" in intent_payload['intent']:
        print(f"🛑 STOP command detected: {intent_payload['intent']}")
    
    try:
        send_intent(intent_payload)
        print("✅ Command sent to browser\n")
    except Exception as e:
        print(f"❌ Failed to send: {e}\n")

# -------------------- Main Loop -------------------- #
if __name__ == "__main__":
    print("\n" + "="*60)
    print("🎙️ CONTINUOUS VOICE-BASED WEB ACCESSIBILITY")
    print("="*60)
    print("✅ Models loaded successfully!")
    print("📡 Make sure WebSocket server is running (python ws_server.py)")
    print("🌐 Make sure Chrome extension is loaded")
    print("💡 Press Ctrl+C to exit")
    print("="*60 + "\n")
    
    time.sleep(1)
    
    try:
        while True:
            try:
                raw_file = record_audio()
                
                # Skip if no audio detected
                if raw_file is None:
                    time.sleep(0.5)
                    continue
                
                clean_file = denoise_audio(raw_file)
                text = transcribe_audio(clean_file)
                
                if text and text.strip() and len(text.strip()) > 2:
                    process_command(text)
                else:
                    print("⚠️ No clear speech detected, try again\n")
                    
                time.sleep(0.5)  # Small pause between commands
                
            except KeyboardInterrupt:
                raise
            except Exception as e:
                import traceback
                print(f"❌ Error processing command: {e}")
                print(f"Full error: {traceback.format_exc()}")
                print("Continuing to next command...\n")
                time.sleep(1)
                
    except KeyboardInterrupt:
        print("\n\n" + "="*60)
        print("👋 Voice system shutting down...")
        print("="*60)
