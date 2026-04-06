from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch

# Load model
tokenizer = AutoTokenizer.from_pretrained("google/flan-t5-base")
model = AutoModelForSeq2SeqLM.from_pretrained("google/flan-t5-base")

device = "cuda" if torch.cuda.is_available() else "cpu"
model = model.to(device)

def classify_intent(command):
    prompt = f"""
    You are a voice assistant. Map user commands to intents.

    Examples:
    - "open gmail" → OPEN_GMAIL
    - "scroll down" → SCROLL_DOWN
    - "read this section" → READ_SECTION
    - "refresh page" → REFRESH_PAGE
    - "open youtube" → OPEN_YOUTUBE
    - "close tab" → CLOSE_TAB

    Now classify:
    User: {command}
    Intent:
    """
    inputs = tokenizer(prompt, return_tensors="pt").to(device)
    outputs = model.generate(**inputs, max_new_tokens=20)
    intent = tokenizer.decode(outputs[0], skip_special_tokens=True).strip()
    return intent

# Test
while True:
    user_input = input("🎤 Command: ")
    if user_input.lower() in ["exit", "quit"]:
        break
    intent = classify_intent(user_input)
    print(f"🎯 Intent: {intent}")
