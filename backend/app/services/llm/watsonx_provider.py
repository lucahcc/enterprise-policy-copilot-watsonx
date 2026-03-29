import logging
from dataclasses import dataclass
from typing import Any

from app.core.config import get_settings
from app.services.llm.base import GenerationRequest, GenerationResult, LLMProvider


logger = logging.getLogger(__name__)


class WatsonxProviderError(RuntimeError):
    pass


@dataclass(slots=True)
class WatsonxCredentials:
    url: str
    api_key: str
    project_id: str
    model_id: str
    api_version: str


class WatsonxProvider(LLMProvider):
    def __init__(self) -> None:
        settings = get_settings()
        self.credentials = WatsonxCredentials(
            url=settings.watsonx_url or "",
            api_key=settings.watsonx_api_key or "",
            project_id=settings.watsonx_project_id or "",
            model_id=settings.watsonx_model_id,
            api_version=settings.watsonx_api_version,
        )
        self.timeout_ms = settings.watsonx_timeout_ms
        self._client = self._build_model_client()

    def generate(self, request_data: GenerationRequest) -> GenerationResult:
        try:
            generated = self._client.generate_text(prompt=request_data.prompt, guardrails=False)
        except TimeoutError as exc:
            raise WatsonxProviderError("watsonx request timed out") from exc
        except Exception as exc:  # noqa: BLE001
            logger.exception("watsonx generation failed")
            raise WatsonxProviderError(f"watsonx generation failed: {exc}") from exc

        answer = generated.strip() if isinstance(generated, str) else str(generated).strip()
        if not answer:
            raise WatsonxProviderError("watsonx returned an empty response")

        return GenerationResult(answer=answer, model_id=self.credentials.model_id)

    def _build_model_client(self) -> Any:
        try:
            from ibm_watsonx_ai import Credentials
            from ibm_watsonx_ai.foundation_models import ModelInference

            sdk_credentials = Credentials(
                url=self.credentials.url,
                api_key=self.credentials.api_key,
            )
            return ModelInference(
                model_id=self.credentials.model_id,
                credentials=sdk_credentials,
                project_id=self.credentials.project_id,
                params={
                    "decoding_method": "greedy",
                    "max_new_tokens": 300,
                    "min_new_tokens": 32,
                    "time_limit": self.timeout_ms,
                },
            )
        except Exception as exc:  # noqa: BLE001
            raise WatsonxProviderError(f"Failed to initialize watsonx SDK client: {exc}") from exc