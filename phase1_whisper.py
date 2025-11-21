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
    print("🤖 Loading Whisper model (base - balanced accuracy & speed)...")
    model = whisper.load_model("base")  # or "large" for highest accuracy
    # Load audio with soundfile to avoid ffmpeg dependency
    audio_data, sample_rate = sf.read(file_path)
    # Convert to mono if stereo
    if len(audio_data.shape) > 1:
        audio_data = audio_data.mean(axis=1)
    # Whisper expects float32 normalized to [-1, 1]
    audio_data = audio_data.astype(np.float32)
    result = model.transcribe(audio_data, language="en", fp16=False)
    print("📝 Transcribed Text:", result["text"])
    return result["text"]

# Main Pipeline
if __name__ == "__main__":
    raw_file = record_audio()
    clean_file = denoise_audio(raw_file)
    text = transcribe_audio(clean_file)
    print("\nFinal Output Command →", text)
