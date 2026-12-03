import * as businessInfoService from '../business-info/business-info.service.js';
import * as menusService from '../menus/menus.service.js';
import * as promotionsService from '../promotions/promotions.service.js';

const CACHE_TTL_MS = 60_000;

let cache = { value: null, expiresAt: 0 };

/** "0812-345" atau "62812345" -> "https://wa.me/62812345". null jika tidak ada nomor. */
export function buildWhatsAppUrl(number) {
  if (!number) return null;
  const digits = String(number).replace(/\D/g, '');
  if (!digits) return null;
  const international = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${international}`;
}

async function buildContext() {
  const [business, menus, promotions] = await Promise.all([
    businessInfoService.getOrNull(),
    menusService.listForChatContext(),
    promotionsService.listForChatContext(),
  ]);

  // Format snake_case mengikuti kontrak AI service
  return {
    business: business
      ? {
          name: business.name,
          description: business.description,
          address: business.address,
          maps_url: business.mapsUrl,
          whatsapp_url: buildWhatsAppUrl(business.whatsappNumber),
          instagram_url: business.instagramUrl,
          operating_hours: business.operatingHours,
        }
      : null,
    menus: menus.map((m) => ({
      name: m.name,
      category: m.categoryName,
      price: m.price,
      description: m.description,
      is_available: m.isAvailable,
    })),
    promotions: promotions.map((p) => ({
      title: p.title,
      description: p.description,
      start_date: p.startDate,
      end_date: p.endDate,
    })),
  };
}

/** Snapshot konteks (menu, promo, info usaha), di-cache 60 detik. */
export async function getChatContext() {
  if (cache.value && Date.now() < cache.expiresAt) return cache.value;
  const value = await buildContext();
  cache = { value, expiresAt: Date.now() + CACHE_TTL_MS };
  return value;
}

/** Panggil setelah admin mengubah menu/promo/info usaha agar chatbot langsung memakai data baru. */
export function invalidateChatContext() {
  cache = { value: null, expiresAt: 0 };
}
