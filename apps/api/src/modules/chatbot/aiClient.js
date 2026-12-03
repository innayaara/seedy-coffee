import { env } from '../../config/env.js';
import { ERROR_CODES } from '../../config/constants.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../utils/AppError.js';

const aiUnavailable = () =>
  new AppError(503, ERROR_CODES.AI_UNAVAILABLE, 'Asisten Seedy sedang tidak tersedia');

/** Jawaban tiruan untuk pengembangan frontend/backend sebelum AI service siap (AI_MOCK=true). */
function mockReply() {
  return {
    reply:
      'Ini jawaban tiruan karena AI_MOCK aktif. Asisten Seedy yang sebenarnya belum terhubung.',
    intent: 'mock',
    confidence: 1,
    source: 'template',
    handoff: null,
  };
}

/**
 * Memanggil POST {AI_SERVICE_URL}/internal/v1/chat.
 * Kontrak: docs/contracts/ai-service-contract.md
 * @param {object} payload body request (snake_case, sesuai kontrak)
 */
export async function requestChatReply(payload) {
  if (env.AI_MOCK) return mockReply();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.AI_TIMEOUT_MS);

  try {
    const response = await fetch(`${env.AI_SERVICE_URL}/internal/v1/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Key': env.AI_INTERNAL_KEY,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      logger.warn({ status: response.status, requestId: payload.request_id }, 'AI service error');
      throw aiUnavailable();
    }
    return await response.json();
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.warn({ err, requestId: payload.request_id }, 'AI service tidak dapat dihubungi');
    throw aiUnavailable();
  } finally {
    clearTimeout(timer);
  }
}
