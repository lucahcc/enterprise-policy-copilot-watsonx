from datetime import datetime

from pydantic import BaseModel, Field


class FeedbackRequest(BaseModel):
    chat_turn_id: int = Field(ge=1)
    thumbs_up: bool
    comment: str | None = Field(default=None, max_length=2000)


class FeedbackResponse(BaseModel):
    id: int
    chat_turn_id: int
    thumbs_up: bool
    comment: str | None = None
    created_at: datetime