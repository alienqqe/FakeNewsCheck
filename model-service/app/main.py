from functools import lru_cache

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from model.verifier import FactCheckVerifier


app = FastAPI(title="Fake News Model Service")


class VerificationRequest(BaseModel):
    claim: str = Field(min_length=1)
    evidence: list[str] = Field(min_length=1)


class VerificationResponse(BaseModel):
    claim: str
    verdict: str
    confidence: float
    explanation: str


@lru_cache(maxsize=1)
def get_verifier() -> FactCheckVerifier:
    return FactCheckVerifier()


@app.get("/")
def root() -> dict:
    return {"status": "ok"}


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/verify", response_model=VerificationResponse)
def verify(request: VerificationRequest) -> dict:
    try:
        verifier = get_verifier()
        return verifier.verify(request.claim, request.evidence)
    except FileNotFoundError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
