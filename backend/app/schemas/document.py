from datetime import datetime

from pydantic import BaseModel, Field


class ChunkSummary(BaseModel):
    id: int
    chunk_index: int
    chroma_id: str
    created_at: datetime


class DocumentResponse(BaseModel):
    id: int
    filename: str
    content_type: str
    stored_path: str
    file_size: int
    uploaded_at: datetime
    chunk_count: int = Field(default=0)
    chunks: list[ChunkSummary] = Field(default_factory=list)


class UploadResponse(BaseModel):
    document: DocumentResponse
    message: str = "uploaded"