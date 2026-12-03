import { requestChatReply } from './aiClient.js';
import { getChatContext } from './chatContext.service.js';

/**
 * Orkestrasi chat: ambil konteks, panggil AI service, bentuk respons untuk frontend.
 * Express tidak mengklasifikasi intent sendiri; itu tugas AI service.
 */
export async function chat({ message, history, requestId }) {
  const context = await getChatContext();

  const result = await requestChatReply({
    request_id: requestId,
    message,
    history,
    context,
  });

  return {
    reply: result.reply,
    intent: result.intent,
    handoff: result.handoff ?? null,
  };
}
