from datetime import datetime

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=4000)
    top_k: int | None = Field(default=None, ge=1, le=10)


class Citation(BaseModel):
    document_id: int
    chunk_id: int
    filename: str
    chunk_index: int
    quote: str


class RetrievedChunk(BaseModel):
    document_id: int
    chunk_id: int
    chroma_id: str
    filename: str
    chunk_index: int
    score: float
    content: str


class RiskFlags(BaseModel):
    low_evidence: bool = False
    refusal: bool = False


class ChatResponse(BaseModel):
    chat_turn_id: int
    answer: str
    citations: list[Citation] = Field(default_factory=list)
    latency_ms: int
    model_id: str
    prompt_version: str
    risk_flags: RiskFlags
    retrieved_chunks: list[RetrievedChunk] = Field(default_factory=list)
    created_at: datetime