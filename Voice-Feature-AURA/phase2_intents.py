import csv
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score
import joblib

# ----------------- Load Expanded Dataset -----------------
commands = []
intents = []

with open("commands_dataset_expanded.csv", "r", encoding="utf-8") as f:
    reader = csv.reader(f)
    next(reader)  # skip header
    for row in reader:
        command, intent = row
        commands.append(command)
        intents.append(intent)

print(f"✅ Loaded {len(commands)} commands with {len(set(intents))} unique intents")

# ----------------- Split into Training and Test Sets -----------------
X_train, X_test, y_train, y_test = train_test_split(
    commands, intents, test_size=0.2, random_state=42, stratify=intents
)

# ----------------- Feature Extraction -----------------
vectorizer = TfidfVectorizer(ngram_range=(1, 2), lowercase=True)
X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)

# ----------------- Train Classifier -----------------
classifier = LogisticRegression(max_iter=1000)
classifier.fit(X_train_vec, y_train)

# ----------------- Evaluate -----------------
y_pred = classifier.predict(X_test_vec)
print("\n📊 Classification Report:\n")
print(classification_report(y_test, y_pred))
print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")

# ----------------- Save Model and Vectorizer -----------------
joblib.dump(classifier, "intent_classifier.pkl")
joblib.dump(vectorizer, "tfidf_vectorizer.pkl")
print("\n✅ Model and vectorizer saved as 'intent_classifier.pkl' and 'tfidf_vectorizer.pkl'")

# ----------------- Optional: Test Prediction -----------------
def predict_intent(command):
    vec = vectorizer.transform([command])
    return classifier.predict(vec)[0]

# Example usage
example_command = "please scroll the page down"
predicted_intent = predict_intent(example_command)
print(f"\nExample: '{example_command}' => Predicted Intent: {predicted_intent}")
