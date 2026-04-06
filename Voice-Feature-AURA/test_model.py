import joblib

# Load saved model and vectorizer
classifier = joblib.load("intent_classifier.pkl")
vectorizer = joblib.load("tfidf_vectorizer.pkl")

# Test a single command
command = "please scroll the page down"
vec = vectorizer.transform([command])
predicted_intent = classifier.predict(vec)[0]
print(f"Command: '{command}' => Intent: {predicted_intent}")

# Test multiple commands at once
test_commands = [
    "open new tab",
    "zoom in",
    "refresh page",
    "read this content"
]

vec = vectorizer.transform(test_commands)
predicted_intents = classifier.predict(vec)
for cmd, intent in zip(test_commands, predicted_intents):
    print(f"'{cmd}' => {intent}")
