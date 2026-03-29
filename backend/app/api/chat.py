from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.schemas.feedback import FeedbackRequest, FeedbackResponse
from app.services.rag_service import RagService


router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
def chat(request_data: ChatRequest, db: Session = Depends(get_db)) -> ChatResponse:
    service = RagService(db)
    return service.chat(request_data)


@router.post("/feedback", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
def feedback(request_data: FeedbackRequest, db: Session = Depends(get_db)) -> FeedbackResponse:
    service = RagService(db)
    return service.save_feedback(request_data)