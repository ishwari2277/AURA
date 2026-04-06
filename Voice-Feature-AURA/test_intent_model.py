from transformers import T5Tokenizer, T5ForConditionalGeneration

tokenizer = T5Tokenizer.from_pretrained("./results")
model = T5ForConditionalGeneration.from_pretrained("./results")

def predict_intent(command):
    input_ids = tokenizer(f"classify intent: {command}", return_tensors="pt").input_ids
    outputs = model.generate(input_ids)
    intent = tokenizer.decode(outputs[0], skip_special_tokens=True)
    return intent

# Example test
print(predict_intent("scroll down a bit please"))
