import sounddevice as sd
import numpy as np
import wavio
import noisereduce as nr
import soundfile as sf
import whisper

# Step 1: Record audio
def record_audio(filename="command.wav", duration=4, fs=16000):
    print("🎤 Speak your command...")
    audio = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype=np.int16)
    sd.wait()  # Wait until recording is finished
    wavio.write(filename, audio, fs, sampwidth=2)
    print(f"✅ Audio saved as {filename}")
    return filename

# Step 2: Noise reduction
def denoise_audio(input_file="command.wav", output_file="clean_command.wav"):
    print("✨ Reducing background noise...")
    data, rate = sf.read(input_file)
    reduced_noise = nr.reduce_noise(y=data, sr=rate)
    sf.write(output_file, reduced_noise, rate)
    print(f"✅ Clean audio saved as {output_file}")
    return output_file

# Step 3: Transcribe with Whisper
def transcribe_audio(file_path):
    print("🤖 Loading Whisper model (medium for accuracy)...")
    model = whisper.load_model("medium")  # or "large" for highest accuracy
    result = model.transcribe(file_path, language="en")
    print("📝 Transcribed Text:", result["text"])
    return result["text"]

# Main Pipeline
if __name__ == "__main__":
    raw_file = record_audio()
    clean_file = denoise_audio(raw_file)
    text = transcribe_audio(clean_file)
    print("\nFinal Output Command →", text)
