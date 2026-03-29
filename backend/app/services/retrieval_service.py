import hashlib
import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import Any

import chromadb
from chromadb.api.models.Collection import Collection

from app.core.config import get_settings


@dataclass(slots=True)
class SearchChunkResult:
    chroma_id: str
    content: str
    metadata: dict[str, Any]
    distance: float | None
    score: float


class RetrievalService:
    def __init__(self) -> None:
        settings = get_settings()
        settings.chroma_dir.mkdir(parents=True, exist_ok=True)
        self._client = chromadb.PersistentClient(path=str(settings.chroma_dir))
        self._collection = self._client.get_or_create_collection(name="document_chunks")

    @property
    def collection(self) -> Collection:
        return self._collection

    def add_chunks(self, ids: list[str], texts: list[str], metadatas: list[dict[str, Any]]) -> None:
        embeddings = [self._embed_text(text) for text in texts]
        self.collection.upsert(ids=ids, documents=texts, metadatas=metadatas, embeddings=embeddings)

    def search_chunks(self, query: str, limit: int = 5) -> list[SearchChunkResult]:
        if self.collection.count() == 0:
            return []

        query_embedding = self._embed_text(query)
        response = self.collection.query(query_embeddings=[query_embedding], n_results=limit)

        ids = response.get("ids", [[]])
        documents = response.get("documents", [[]])
        metadatas = response.get("metadatas", [[]])
        distances = response.get("distances", [[]])

        chunk_results: list[SearchChunkResult] = []
        for chroma_id, content, metadata, distance in zip(
            ids[0] if ids else [],
            documents[0] if documents else [],
            metadatas[0] if metadatas else [],
            distances[0] if distances else [],
        ):
            chunk_results.append(
                SearchChunkResult(
                    chroma_id=chroma_id,
                    content=content,
                    metadata=metadata or {},
                    distance=distance,
                    score=self.score_text_match(query, content),
                )
            )

        return chunk_results

    def score_text_match(self, query: str, text: str) -> float:
        query_tokens = set(re.findall(r"\w+", query.lower()))
        text_tokens = set(re.findall(r"\w+", text.lower()))
        if not query_tokens or not text_tokens:
            return 0.0
        return len(query_tokens & text_tokens) / len(query_tokens)

    def _embed_text(self, text: str, dimensions: int = 128) -> list[float]:
        tokens = re.findall(r"\w+", text.lower())
        counts = Counter(tokens)
        vector = [0.0] * dimensions

        for token, count in counts.items():
            digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
            index = int(digest[:8], 16) % dimensions
            vector[index] += float(count)

        norm = math.sqrt(sum(value * value for value in vector))
        if norm == 0:
            return vector
        return [value / norm for value in vector]