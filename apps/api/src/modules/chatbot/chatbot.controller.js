import { ok } from '../../utils/response.js';
import * as chatbotService from './chatbot.service.js';

export const chat = async (req, res) => {
  const { message, history } = req.validated.body;
  const data = await chatbotService.chat({ message, history, requestId: String(req.id) });
  return ok(res, data);
};
