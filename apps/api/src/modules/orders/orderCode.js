import crypto from 'node:crypto';

// Tanpa karakter yang mudah tertukar (0/O, 1/I)
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
export const ORDER_CODE_PREFIX = 'SDY';

/**
 * Kode pesanan acak, mis. "SDY-7K2M9Q". Sengaja tidak berurutan,
 * sehingga pelanggan tidak bisa menebak kode pesanan orang lain.
 */
export function generateOrderCode() {
  let suffix = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    suffix += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return `${ORDER_CODE_PREFIX}-${suffix}`;
}

export const ORDER_CODE_PATTERN = /^SDY-[A-Z0-9]{6}$/;
