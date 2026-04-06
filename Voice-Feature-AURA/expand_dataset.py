import csv
from transformers import pipeline
from dataset import dataset
from tqdm import tqdm  # progress bar

# ----------------- Load Paraphrasing Model -----------------
print("⏳ Loading paraphrasing model (Vamsi/T5_Paraphrase_Paws)...")
paraphraser = pipeline("text2text-generation", model="Vamsi/T5_Paraphrase_Paws")

# ----------------- Expand Dataset -----------------
expanded_data = []

# Wrap outer loop with tqdm progress bar
for intent, commands in tqdm(dataset.items(), desc="Intents"):
    for cmd in tqdm(commands, desc=f"Commands for {intent}", leave=False):
        expanded_data.append([cmd, intent])  # keep original command

        try:
            paraphrases = paraphraser(
                f"paraphrase: {cmd}",
                max_new_tokens=50,
                num_beams=10,
                num_return_sequences=5,
                temperature=1.2,
                do_sample=True,
                top_k=50
            )
            for p in paraphrases:
                text = p["generated_text"].strip()
                if [text, intent] not in expanded_data:
                    expanded_data.append([text, intent])
        except Exception as e:
            print(f"⚠️ Error paraphrasing '{cmd}': {e}")

# ----------------- Save to CSV -----------------
with open("commands_dataset_expanded.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["text", "intent"])
    for row in expanded_data:
        writer.writerow(row)

print("✅ Expanded dataset saved as commands_dataset_expanded.csv")
print(f"📊 Total samples generated: {len(expanded_data)}")
