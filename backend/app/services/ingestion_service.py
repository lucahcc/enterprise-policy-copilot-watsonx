from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import Document, DocumentChunk
from app.schemas.document import ChunkSummary, DocumentResponse
from app.services.retrieval_service import RetrievalService


class IngestionService:
    SUPPORTED_EXTENSIONS = {".txt", ".md"}
    STUB_EXTENSIONS = {".pdf", ".docx"}

    def __init__(self, db: Session) -> None:
        self.db = db
        self.settings = get_settings()
        self.retrieval_service = RetrievalService()
        self.settings.upload_dir.mkdir(parents=True, exist_ok=True)

    async def ingest_upload(self, upload_file: UploadFile) -> DocumentResponse:
        extension = Path(upload_file.filename or "").suffix.lower()
        self._validate_extension(extension)

        file_bytes = await upload_file.read()
        if not file_bytes:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")

        content = self._parse_text(file_bytes, extension)
        chunks = self._split_text(content)
        if not chunks:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No text content found")

        stored_path = self._save_file(upload_file.filename or f"upload{extension}", file_bytes)
        uploaded_at = datetime.now(timezone.utc)

        document = Document(
            filename=upload_file.filename or stored_path.name,
            content_type=upload_file.content_type or "text/plain",
            stored_path=str(stored_path),
            file_size=len(file_bytes),
            uploaded_at=uploaded_at,
        )
        self.db.add(document)
        self.db.flush()

        chunk_records: list[DocumentChunk] = []
        chroma_ids: list[str] = []
        metadatas: list[dict[str, str | int]] = []

        for index, chunk_content in enumerate(chunks):
            chroma_id = f"document-{document.id}-chunk-{index}"
            chunk = DocumentChunk(
                document_id=document.id,
                chunk_index=index,
                content=chunk_content,
                chroma_id=chroma_id,
                created_at=uploaded_at,
            )
            self.db.add(chunk)
            chunk_records.append(chunk)
            chroma_ids.append(chroma_id)
            metadatas.append(
                {
                    "document_id": document.id,
                    "filename": document.filename,
                    "chunk_index": index,
                    "uploaded_at": uploaded_at.isoformat(),
                }
            )

        self.db.commit()
        for chunk in chunk_records:
            self.db.refresh(chunk)
        self.db.refresh(document)

        self.retrieval_service.add_chunks(chroma_ids, chunks, metadatas)

        return self._to_document_response(document, chunk_records)

    def list_documents(self) -> list[DocumentResponse]:
        documents = self.db.query(Document).order_by(Document.uploaded_at.desc()).all()
        return [self._to_document_response(document, document.chunks) for document in documents]

    def _validate_extension(self, extension: str) -> None:
        if extension in self.SUPPORTED_EXTENSIONS:
            return
        if extension in self.STUB_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_501_NOT_IMPLEMENTED,
                detail=f"Parser stub exists for {extension}, but it is not implemented yet",
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .txt and .md files are supported right now",
        )

    def _parse_text(self, file_bytes: bytes, extension: str) -> str:
        if extension in self.SUPPORTED_EXTENSIONS:
            return file_bytes.decode("utf-8")
        if extension in self.STUB_EXTENSIONS:
            raise NotImplementedError(f"Parser for {extension} is not implemented")
        raise ValueError(f"Unsupported extension: {extension}")

    def _save_file(self, filename: str, file_bytes: bytes) -> Path:
        safe_name = Path(filename).name
        stored_name = f"{uuid4()}_{safe_name}"
        stored_path = self.settings.upload_dir / stored_name
        stored_path.write_bytes(file_bytes)
        return stored_path

    def _split_text(self, content: str) -> list[str]:
        paragraphs = [paragraph.strip() for paragraph in content.split("\n\n") if paragraph.strip()]
        if not paragraphs:
            return []

        chunks: list[str] = []
        current = ""

        for paragraph in paragraphs:
            candidate = paragraph if not current else f"{current}\n\n{paragraph}"
            if len(candidate) <= self.settings.chunk_max_chars:
                current = candidate
                continue

            if current:
                chunks.append(current)
                overlap = current[-self.settings.chunk_overlap_chars :] if self.settings.chunk_overlap_chars > 0 else ""
                current = f"{overlap}\n\n{paragraph}".strip()
            else:
                chunks.extend(self._split_long_paragraph(paragraph))
                current = ""

        if current:
            chunks.append(current)

        return chunks

    def _split_long_paragraph(self, paragraph: str) -> list[str]:
        max_chars = self.settings.chunk_max_chars
        overlap = self.settings.chunk_overlap_chars
        chunks: list[str] = []
        start = 0

        while start < len(paragraph):
            end = min(start + max_chars, len(paragraph))
            chunks.append(paragraph[start:end].strip())
            if end == len(paragraph):
                break
            start = max(end - overlap, start + 1)

        return [chunk for chunk in chunks if chunk]

    def _to_document_response(
        self,
        document: Document,
        chunk_records: list[DocumentChunk],
    ) -> DocumentResponse:
        return DocumentResponse(
            id=document.id,
            filename=document.filename,
            content_type=document.content_type,
            stored_path=document.stored_path,
            file_size=document.file_size,
            uploaded_at=document.uploaded_at,
            chunk_count=len(chunk_records),
            chunks=[
                ChunkSummary(
                    id=chunk.id,
                    chunk_index=chunk.chunk_index,
                    chroma_id=chunk.chroma_id,
                    created_at=chunk.created_at,
                )
                for chunk in chunk_records
            ],
        )