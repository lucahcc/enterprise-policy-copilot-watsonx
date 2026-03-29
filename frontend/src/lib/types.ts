export type AppRole = 'user' | 'admin';

export interface ChunkSummary {
  id: number;
  chunk_index: number;
  chroma_id: string;
  created_at: string;
}

export interface DocumentRecord {
  id: number;
  filename: string;
  content_type: string;
  stored_path: string;
  file_size: number;
  uploaded_at: string;
  chunk_count: number;
  chunks: ChunkSummary[];
}

export interface UploadResponse {
  document: DocumentRecord;
  message: string;
}

export interface Citation {
  document_id: number;
  chunk_id: number;
  filename: string;
  chunk_index: number;
  quote: string;
}

export interface RetrievedChunk {
  document_id: number;
  chunk_id: number;
  chroma_id: string;
  filename: string;
  chunk_index: number;
  score: number;
  content: string;
}

export interface RiskFlags {
  low_evidence: boolean;
  refusal: boolean;
}

export interface ChatResponse {
  chat_turn_id: number;
  answer: string;
  citations: Citation[];
  latency_ms: number;
  model_id: string;
  prompt_version: string;
  risk_flags: RiskFlags;
  retrieved_chunks: RetrievedChunk[];
  created_at: string;
}

export interface FeedbackResponse {
  id: number;
  chat_turn_id: number;
  thumbs_up: boolean;
  comment: string | null;
  created_at: string;
}