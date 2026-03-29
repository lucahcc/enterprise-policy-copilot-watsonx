from app.services.llm.base import GenerationRequest, GenerationResult, LLMProvider


class MockProvider(LLMProvider):
    model_id = "mock-grounded-provider"

    def generate(self, request: GenerationRequest) -> GenerationResult:
        if request.refusal_hint or not request.retrieved_chunks:
            return GenerationResult(
                answer=(
                    "I do not have enough grounded evidence to answer this safely. "
                    "Please upload relevant policy documents first, then try again."
                ),
                model_id=self.model_id,
            )

        lead_chunk = request.retrieved_chunks[0]
        supporting_lines = [
            f"- {chunk.filename} chunk {chunk.chunk_index}: {chunk.content[:220]}"
            for chunk in request.retrieved_chunks[:2]
        ]
        answer = (
            "Grounded answer based on the retrieved policy text:\n\n"
            f"{lead_chunk.content[:320].strip()}\n\n"
            "Supporting evidence:\n"
            + "\n".join(supporting_lines)
        )
        return GenerationResult(answer=answer, model_id=self.model_id)