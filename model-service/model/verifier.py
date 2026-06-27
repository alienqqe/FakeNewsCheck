import re

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer


MODEL_NAME = "MoritzLaurer/DeBERTa-v3-base-mnli-fever-anli"
DECISION_THRESHOLD = 0.70
LABEL_TO_VERDICT = {
    "entailment": "supported",
    "neutral": "not_enough_evidence",
    "contradiction": "refuted",
}


class FactCheckVerifier:
    def __init__(self, model_name: str = MODEL_NAME):
        self.device = get_device()
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name)
        self.model.to(self.device)
        self.model.eval()

    def verify(self, claim: str, evidence: list[str]) -> dict:
        cleaned_claim = claim.strip()
        cleaned_evidence = [item.strip() for item in evidence if item.strip()]

        if not cleaned_claim:
            raise ValueError("Claim cannot be empty.")

        if not cleaned_evidence:
            raise ValueError("Evidence cannot be empty.")

        evidence_sentences = build_evidence_candidates(cleaned_evidence)
        scored_sentences = [
            self.score_pair(sentence, cleaned_claim) for sentence in evidence_sentences
        ]

        strongest_result = choose_verification_result(scored_sentences)

        return {
            "claim": cleaned_claim,
            "verdict": strongest_result["verdict"],
            "confidence": strongest_result["confidence"],
            "explanation": build_explanation(
                strongest_result["verdict"],
                strongest_result["evidence"],
                strongest_result["scores"],
            ),
        }

    def score_pair(self, premise: str, hypothesis: str) -> dict:
        inputs = self.tokenizer(
            premise,
            hypothesis,
            truncation=True,
            max_length=512,
            return_tensors="pt",
        )
        inputs = {key: value.to(self.device) for key, value in inputs.items()}

        with torch.no_grad():
            output = self.model(**inputs)

        probabilities = torch.softmax(output.logits[0], dim=-1).detach().cpu().tolist()
        label_scores = get_label_scores(self.model.config.id2label, probabilities)
        best_label = max(label_scores, key=label_scores.get)

        return {
            "evidence": premise,
            "label": best_label,
            "verdict": LABEL_TO_VERDICT[best_label],
            "confidence": float(label_scores[best_label]),
            "scores": label_scores,
        }


def choose_verification_result(scored_sentences: list[dict]) -> dict:
    best_entailment = max(
        scored_sentences,
        key=lambda result: result["scores"].get("entailment", 0),
    )
    best_contradiction = max(
        scored_sentences,
        key=lambda result: result["scores"].get("contradiction", 0),
    )

    entailment_score = best_entailment["scores"].get("entailment", 0)
    contradiction_score = best_contradiction["scores"].get("contradiction", 0)

    if entailment_score >= DECISION_THRESHOLD:
        return build_decision(best_entailment, "supported", "entailment")

    if contradiction_score >= DECISION_THRESHOLD:
        return build_decision(best_contradiction, "refuted", "contradiction")

    best_neutral = max(
        scored_sentences,
        key=lambda result: result["scores"].get("neutral", 0),
    )

    return build_decision(best_neutral, "not_enough_evidence", "neutral")


def build_decision(scored_sentence: dict, verdict: str, confidence_label: str) -> dict:
    return {
        "evidence": scored_sentence["evidence"],
        "verdict": verdict,
        "confidence": float(scored_sentence["scores"].get(confidence_label, 0)),
        "scores": scored_sentence["scores"],
    }


def get_device() -> torch.device:
    if torch.cuda.is_available():
        return torch.device("cuda")

    if torch.backends.mps.is_available():
        return torch.device("mps")

    return torch.device("cpu")


def get_label_scores(id2label: dict, probabilities: list[float]) -> dict[str, float]:
    scores = {}

    for index, probability in enumerate(probabilities):
        label = id2label[index].lower()
        scores[label] = float(probability)

    return scores


def build_evidence_candidates(evidence: list[str]) -> list[str]:
    combined_evidence = trim_text(" ".join(evidence), 1800)
    sentences = [
        sentence
        for item in evidence
        for sentence in split_sentences(item)
        if len(sentence.strip()) > 30
    ]

    candidates = []

    if combined_evidence:
        candidates.append(combined_evidence)

    if sentences:
        candidates.extend(sentences[:12])
        return candidates

    candidates.extend(evidence[:5])
    return candidates


def split_sentences(text: str) -> list[str]:
    normalized = " ".join(text.split())
    return re.split(r"(?<=[.!?])\s+", normalized)


def build_explanation(verdict: str, evidence: str, scores: dict[str, float]) -> str:
    evidence_summary = trim_text(evidence, 360)
    score_summary = (
        f"entailment {format_score(scores.get('entailment', 0))}, "
        f"neutral {format_score(scores.get('neutral', 0))}, "
        f"contradiction {format_score(scores.get('contradiction', 0))}"
    )

    if verdict == "supported":
        return f"The strongest evidence supports the claim: \"{evidence_summary}\" Scores: {score_summary}."

    if verdict == "refuted":
        return f"The strongest evidence contradicts the claim: \"{evidence_summary}\" Scores: {score_summary}."

    return f"The strongest evidence is related but does not clearly support or contradict the claim: \"{evidence_summary}\" Scores: {score_summary}."


def format_score(score: float) -> str:
    return f"{round(score * 100)}%"


def trim_text(text: str, max_length: int) -> str:
    normalized = " ".join(text.split())

    if len(normalized) <= max_length:
        return normalized

    candidate = normalized[:max_length].rsplit(" ", 1)[0]
    sentence_end = max(candidate.rfind("."), candidate.rfind("!"), candidate.rfind("?"))

    if sentence_end >= 80:
        return candidate[: sentence_end + 1]

    return candidate + "..."
