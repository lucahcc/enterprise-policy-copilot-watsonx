from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass(slots=True)
class ProviderChunkContext:
    filename: str
    chunk_index: int
    content: str


@dataclass(slots=True)
class GenerationRequest:
    question: str
    prompt: str
    prompt_version: str
    retrieved_chunks: list[ProviderChunkContext]
    refusal_hint: bool = False


@dataclass(slots=True)
class GenerationResult:
    answer: str
    model_id: str


class LLMProvider(ABC):
    @abstractmethod
    def generate(self, request: GenerationRequest) -> GenerationResult:
        raise NotImplementedError