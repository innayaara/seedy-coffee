import { ERROR_CODES } from '../../config/constants.js';
import { AppError } from '../../utils/AppError.js';
import { isDuplicateEntry } from '../../utils/dbErrors.js';
import { invalidateChatContext } from '../chatbot/chatContext.service.js';
import * as categoriesRepository from './categories.repository.js';

const duplicateName = () =>
  AppError.conflict(ERROR_CODES.CONFLICT, 'Nama kategori sudah dipakai', [
    { field: 'name', message: 'Nama kategori sudah dipakai' },
  ]);

export const listPublic = () => categoriesRepository.findActive();

/** Dipakai modul lain (mis. menus) untuk memastikan kategori ada. */
export const findById = (id) => categoriesRepository.findById(id);

// ---- Admin ----
export const listAdmin = () => categoriesRepository.findAllWithMenuCount();

export async function create(data) {
  try {
    const id = await categoriesRepository.insert(data);
    invalidateChatContext();
    return await categoriesRepository.findById(id);
  } catch (err) {
    if (isDuplicateEntry(err)) throw duplicateName();
    throw err;
  }
}

export async function update(id, data) {
  if (!(await categoriesRepository.findById(id)))
    throw AppError.notFound('Kategori tidak ditemukan');
  try {
    await categoriesRepository.update(id, data);
  } catch (err) {
    if (isDuplicateEntry(err)) throw duplicateName();
    throw err;
  }
  invalidateChatContext();
  return categoriesRepository.findById(id);
}

export async function remove(id) {
  if (!(await categoriesRepository.findById(id)))
    throw AppError.notFound('Kategori tidak ditemukan');
  if ((await categoriesRepository.countMenusReferencing(id)) > 0) {
    throw AppError.conflict(
      ERROR_CODES.CONFLICT,
      'Kategori masih dipakai oleh menu (termasuk menu yang sudah dihapus). Nonaktifkan kategori jika tidak ingin menampilkannya.',
    );
  }
  await categoriesRepository.remove(id);
  invalidateChatContext();
  return null;
}
