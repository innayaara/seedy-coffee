import { AppError } from '../../utils/AppError.js';
import { emptyToNull } from '../../utils/text.js';
import { invalidateChatContext } from '../chatbot/chatContext.service.js';
import * as businessInfoRepository from './business-info.repository.js';

export async function getPublic() {
  const info = await businessInfoRepository.get();
  if (!info) throw AppError.notFound('Info usaha belum diisi');
  return info;
}

/** Untuk konteks chatbot: tidak error jika belum diisi. */
export const getOrNull = () => businessInfoRepository.get();

// ---- Admin ----
export async function update(data) {
  await businessInfoRepository.upsert({
    name: data.name,
    description: emptyToNull(data.description),
    address: emptyToNull(data.address),
    mapsUrl: emptyToNull(data.mapsUrl),
    whatsappNumber: emptyToNull(data.whatsappNumber),
    instagramUrl: emptyToNull(data.instagramUrl),
    operatingHours: data.operatingHours ?? null,
  });
  invalidateChatContext();
  return getPublic();
}
