import json
import logging
import time
from dataclasses import dataclass

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import ChatFeedback, ChatTurn, Document, DocumentChunk
from app.schemas.chat import ChatRequest, ChatResponse, Citation, RetrievedChunk, RiskFlags
from app.schemas.feedback import FeedbackRequest, FeedbackResponse
from app.services.llm.base import GenerationRequest, LLMProvider, ProviderChunkContext
from app.services.llm.mock_provider import MockProvider
from app.services.llm.watsonx_provider import WatsonxProvider, WatsonxProviderError
from app.services.retrieval_service import RetrievalService


logger = logging.getLogger(__name__)


@dataclass(slots=True)
class ChunkRecord:
    document_id: int
    chunk_id: int
    chroma_id: str
    filename: str
    chunk_index: int
    content: str
    score: float


class RagService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.settings = get_settings()
        self.retrieval_service = RetrievalService()
        self.provider = self._build_provider()
        self.fallback_provider = MockProvider()

    def chat(self, request_data: ChatRequest) -> ChatResponse:
        started_at = time.perf_counter()
        top_k = request_data.top_k or self.settings.rag_top_k
        retrieved_chunks = self._retrieve_chunks(request_data.question, top_k)

        low_evidence = not retrieved_chunks or retrieved_chunks[0].score < self.settings.evidence_score_threshold
        prompt = self._build_prompt(request_data.question, retrieved_chunks)
        generation_request = GenerationRequest(
            question=request_data.question,
            prompt=prompt,
            prompt_version=self.settings.prompt_version,
            retrieved_chunks=[
                ProviderChunkContext(
                    filename=chunk.filename,
                    chunk_index=chunk.chunk_index,
                    content=chunk.content,
                )
                for chunk in retrieved_chunks
            ],
            refusal_hint=low_evidence,
        )
        generation = self._generate_response(generation_request)
        latency_ms = int((time.perf_counter() - started_at) * 1000)

        risk_flags = RiskFlags(low_evidence=low_evidence, refusal=low_evidence)
        citations = [] if low_evidence else self._build_citations(retrieved_chunks)
        response_chunks = self._build_retrieved_chunk_models(retrieved_chunks)

        chat_turn = ChatTurn(
            question=request_data.question,
            answer=generation.answer,
            model_id=generation.model_id,
            prompt_version=self.settings.prompt_version,
            latency_ms=latency_ms,
            risk_flag_json=risk_flags.model_dump_json(),
            citations_json=json.dumps([citation.model_dump() for citation in citations]),
            retrieved_chunks_json=json.dumps([chunk.model_dump() for chunk in response_chunks]),
        )
        self.db.add(chat_turn)
        self.db.commit()
        self.db.refresh(chat_turn)

        return ChatResponse(
            chat_turn_id=chat_turn.id,
            answer=generation.answer,
            citations=citations,
            latency_ms=latency_ms,
            model_id=generation.model_id,
            prompt_version=self.settings.prompt_version,
            risk_flags=risk_flags,
            retrieved_chunks=response_chunks,
            created_at=chat_turn.created_at,
        )

    def save_feedback(self, request_data: FeedbackRequest) -> FeedbackResponse:
        chat_turn = self.db.get(ChatTurn, request_data.chat_turn_id)
        if chat_turn is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat turn not found")

        feedback = ChatFeedback(
            chat_turn_id=request_data.chat_turn_id,
            thumbs_up=request_data.thumbs_up,
            comment=request_data.comment,
        )
        self.db.add(feedback)
        self.db.commit()
        self.db.refresh(feedback)

        return FeedbackResponse(
            id=feedback.id,
            chat_turn_id=feedback.chat_turn_id,
            thumbs_up=feedback.thumbs_up,
            comment=feedback.comment,
            created_at=feedback.created_at,
        )

    def _build_provider(self) -> LLMProvider:
        if self.settings.watsonx_url and self.settings.watsonx_api_key and self.settings.watsonx_project_id:
            try:
                provider = WatsonxProvider()
                logger.info("Active LLM provider: watsonx")
                return provider
            except WatsonxProviderError:
                logger.exception("Failed to initialize watsonx provider, falling back to mock provider")

        logger.info("Active LLM provider: mock")
        return MockProvider()

    def _generate_response(self, request_data: GenerationRequest):
        try:
            return self.provider.generate(request_data)
        except WatsonxProviderError:
            logger.exception("watsonx provider failed during generation, using mock fallback")
            return self.fallback_provider.generate(request_data)

    def _retrieve_chunks(self, question: str, top_k: int) -> list[ChunkRecord]:
        search_results = self.retrieval_service.search_chunks(question, limit=top_k)
        if not search_results:
            return []

        chroma_ids = [result.chroma_id for result in search_results]
        chunk_rows = (
            self.db.query(DocumentChunk, Document)
            .join(Document, Document.id == DocumentChunk.document_id)
            .filter(DocumentChunk.chroma_id.in_(chroma_ids))
            .all()
        )
        chunk_map = {
            chunk.chroma_id: (chunk, document)
            for chunk, document in chunk_rows
        }

        records: list[ChunkRecord] = []
        for result in search_results:
            row = chunk_map.get(result.chroma_id)
            if row is None:
                continue
            chunk, document = row
            records.append(
                ChunkRecord(
                    document_id=document.id,
                    chunk_id=chunk.id,
                    chroma_id=chunk.chroma_id,
                    filename=document.filename,
                    chunk_index=chunk.chunk_index,
                    content=chunk.content,
                    score=result.score,
                )
            )

        return records

    def _build_prompt(self, question: str, chunks: list[ChunkRecord]) -> str:
        if not chunks:
            context_block = "No supporting document context was retrieved."
        else:
            context_block = "\n\n".join(
                [
                    f"[Source: {chunk.filename} | chunk {chunk.chunk_index}]\n{chunk.content}"
                    for chunk in chunks
                ]
            )

        return (
            "You are an enterprise policy assistant. Answer only from the provided context. "
            "If the evidence is weak or missing, say that the user should upload relevant documents first.\n\n"
            f"Question: {question}\n\n"
            f"Context:\n{context_block}\n"
        )

    def _build_citations(self, chunks: list[ChunkRecord]) -> list[Citation]:
        return [
            Citation(
                document_id=chunk.document_id,
                chunk_id=chunk.chunk_id,
                filename=chunk.filename,
                chunk_index=chunk.chunk_index,
                quote=chunk.content[:240],
            )
            for chunk in chunks
        ]

    def _build_retrieved_chunk_models(self, chunks: list[ChunkRecord]) -> list[RetrievedChunk]:
        return [
            RetrievedChunk(
                document_id=chunk.document_id,
                chunk_id=chunk.chunk_id,
                chroma_id=chunk.chroma_id,
                filename=chunk.filename,
                chunk_index=chunk.chunk_index,
                score=round(chunk.score, 4),
                content=chunk.content,
            )
            for chunk in chunks
        ]