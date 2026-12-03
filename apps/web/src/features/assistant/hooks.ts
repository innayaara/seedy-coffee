import { useMutation } from '@tanstack/react-query';
import { sendChat } from './api';
import type { ChatMessage } from './types';

export const useSendChat = () =>
  useMutation({
    mutationFn: ({ message, history }: { message: string; history: ChatMessage[] }) =>
      sendChat(message, history),
  });
