import { api } from '@/lib/apiClient';
import type { ChatMessage, ChatReply } from './types';

export const sendChat = (message: string, history: ChatMessage[]) =>
  api.post<ChatReply>('/chat', { message, history });
