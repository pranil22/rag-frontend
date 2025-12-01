export interface ChatMessage {
  id: string;
  sender: "you" | "bot";
  text: string;
}

export interface UploadResponse {
  chunks: number;
  docId: string;
}

export interface ChatRequest {
  question: string;
  doc_id: string;
}

export interface ChatResponse {
  answer: string;
}

export interface ChatSession {
  id: string;
  title: string;
  docId: string;
}
