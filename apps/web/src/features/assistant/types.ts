export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatHandoff {
  type: 'whatsapp';
  url: string | null;
}

export interface ChatReply {
  reply: string;
  intent: string;
  handoff: ChatHandoff | null;
}
