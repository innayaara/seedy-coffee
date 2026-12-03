import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { todayInTimezone } from '../../utils/date.js';
import { emptyToNull } from '../../utils/text.js';
import { invalidateChatContext } from '../chatbot/chatContext.service.js';
import * as promotionsRepository from './promotions.repository.js';

export const listActive = async () => {
  const rows = await promotionsRepository.findActive(todayInTimezone(env.APP_TIMEZONE));
  // Endpoint publik tidak perlu mengirim flag internal
  return rows.map(({ isActive: _isActive, ...promo }) => promo);
};

export const listForChatContext = listActive;

// ---- Admin ----
export const listAdmin = () => promotionsRepository.findAll();

const toRow = (data) => ({
  title: data.title,
  description: emptyToNull(data.description),
  bannerUrl: emptyToNull(data.bannerUrl),
  startDate: data.startDate,
  endDate: data.endDate,
  isActive: data.isActive,
});

async function getOrThrow(id) {
  const promo = await promotionsRepository.findById(id);
  if (!promo) throw AppError.notFound('Promosi tidak ditemukan');
  return promo;
}

export async function create(data) {
  const id = await promotionsRepository.insert(toRow(data));
  invalidateChatContext();
  return promotionsRepository.findById(id);
}

export async function update(id, data) {
  await getOrThrow(id);
  await promotionsRepository.update(id, toRow(data));
  invalidateChatContext();
  return promotionsRepository.findById(id);
}

export async function remove(id) {
  await getOrThrow(id);
  await promotionsRepository.remove(id);
  invalidateChatContext();
  return null;
}
