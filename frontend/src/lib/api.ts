import type { ChatResponse, DocumentRecord, FeedbackResponse, UploadResponse } from './types';

async function apiRequest<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        message = body.detail;
      }
    } catch {
      const text = await response.text();
      if (text) {
        message = text;
      }
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export function listDocuments(): Promise<DocumentRecord[]> {
  return apiRequest<DocumentRecord[]>('/api/documents');
}

export function uploadDocument(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest<UploadResponse>('/api/upload', {
    method: 'POST',
    body: formData,
  });
}

export function sendChat(question: string, topK?: number): Promise<ChatResponse> {
  return apiRequest<ChatResponse>('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question, top_k: topK }),
  });
}

export function submitFeedback(
  chatTurnId: number,
  thumbsUp: boolean,
  comment?: string,
): Promise<FeedbackResponse> {
  return apiRequest<FeedbackResponse>('/api/feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      chat_turn_id: chatTurnId,
      thumbs_up: thumbsUp,
      comment: comment || null,
    }),
  });
}