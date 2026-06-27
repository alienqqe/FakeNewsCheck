import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

model_name = "MoritzLaurer/DeBERTa-v3-base-mnli-fever-anli"

device = (
    torch.device("mps")
    if torch.backends.mps.is_available()
    else torch.device("cuda")
    if torch.cuda.is_available()
    else torch.device("cpu")
)

tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSequenceClassification.from_pretrained(model_name).to(device)
model.eval()

claim = "Russia was not included in the 4 Nations Face-Off in 2025."
evidence = "The tournament included NHL players representing Canada, Finland, Sweden, and the United States."

inputs = tokenizer(
    evidence,      # premise
    claim,         # hypothesis
    truncation=True,
    return_tensors="pt",
).to(device)

with torch.no_grad():
    output = model(**inputs)

probs = torch.softmax(output.logits[0], dim=-1)

label_names = ["entailment", "neutral", "contradiction"]
scores = {
    label: round(float(score) * 100, 2)
    for label, score in zip(label_names, probs)
}

print(scores)