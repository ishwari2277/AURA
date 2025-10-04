import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
import joblib

# Load your expanded dataset
df = pd.read_csv("commands_dataset_expanded.csv")  # make sure this exists

X = df["command"]
y = df["intent"]

# Convert text to TF-IDF features
vectorizer = TfidfVectorizer(ngram_range=(1,2), max_features=5000)
X_vec = vectorizer.fit_transform(X)

# Train a classifier
classifier = LogisticRegression(max_iter=1000)
classifier.fit(X_vec, y)

# Save the model and vectorizer
joblib.dump(classifier, "intent_classifier.pkl")
joblib.dump(vectorizer, "tfidf_vectorizer.pkl")

print("✅ Model and vectorizer saved successfully!")
