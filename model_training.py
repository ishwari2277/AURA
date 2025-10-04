import pandas as pd
from transformers import T5Tokenizer, T5ForConditionalGeneration, Trainer, TrainingArguments
import torch

# Load your expanded dataset
df = pd.read_csv("data/commands_dataset_expanded.csv")  # <-- updated dataset name

# T5-style formatting
df['input_text'] = "classify intent: " + df['command']
df['target_text'] = df['intent']

# Tokenizer and labels
tokenizer = T5Tokenizer.from_pretrained("google/flan-t5-small")
train_encodings = tokenizer(df['input_text'].tolist(), truncation=True, padding=True)
labels = tokenizer(df['target_text'].tolist(), truncation=True, padding=True).input_ids

# PyTorch dataset
class IntentDataset(torch.utils.data.Dataset):
    def __init__(self, encodings, labels):
        self.encodings = encodings
        self.labels = labels
    def __len__(self):
        return len(self.labels)
    def __getitem__(self, idx):
        item = {key: torch.tensor(val[idx]) for key, val in self.encodings.items()}
        item['labels'] = torch.tensor(self.labels[idx])
        return item

dataset = IntentDataset(train_encodings, labels)

# Training arguments
training_args = TrainingArguments(
    output_dir="./results",
    num_train_epochs=3,
    per_device_train_batch_size=8,
    logging_steps=10,
    save_steps=100,
    evaluation_strategy="steps",
    save_total_limit=2
)

# Initialize Trainer
trainer = Trainer(
    model=T5ForConditionalGeneration.from_pretrained("google/flan-t5-small"),
    args=training_args,
    train_dataset=dataset
)

trainer.train()
