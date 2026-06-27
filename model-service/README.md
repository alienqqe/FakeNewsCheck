# Fact-Check Model Service

This service verifies claims against evidence using a Hugging Face NLI model.

```text
claim + evidence -> supported/refuted/not_enough_evidence
```

The model is loaded in `model/verifier.py`:

```text
MoritzLaurer/DeBERTa-v3-base-mnli-fever-anli
```

## Setup

```bash
cd model-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run API

```bash
uvicorn app.main:app --reload --port 8000
```

## Test

```bash
curl -X POST http://localhost:8000/verify \
  -H "Content-Type: application/json" \
  -d '{
    "claim": "The EU banned petrol cars in 2025.",
    "evidence": [
      "The European Parliament says new CO2-emitting cars and vans should reach zero emissions by 2035."
    ]
  }'
```
