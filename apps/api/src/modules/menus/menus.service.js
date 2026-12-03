import { AppError } from '../../utils/AppError.js';
import { parsePagination } from '../../utils/pagination.js';
import { emptyToNull } from '../../utils/text.js';
import * as categoriesService from '../categories/categories.service.js';
import { invalidateChatContext } from '../chatbot/chatContext.service.js';
import * as menusRepository from './menus.repository.js';

export async function listPublic(query) {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await menusRepository.findPublicList({
    categoryId: query.categoryId,
    search: query.search,
    limit,
    offset,
  });
  return { items: rows, meta: { page, limit, total } };
}

export async function getPublicById(id) {
  const menu = await menusRepository.findPublicById(id);
  if (!menu) throw AppError.notFound('Menu tidak ditemukan atau sedang tidak tersedia');
  return menu;
}

export const listForChatContext = () => menusRepository.findAllAvailable();

export const getAvailableByIds = (ids) => menusRepository.findAvailableByIds(ids);

// ---- Admin ----
export async function listAdmin(query) {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await menusRepository.findAdminList({
    categoryId: query.categoryId,
    search: query.search,
    limit,
    offset,
  });
  return { items: rows, meta: { page, limit, total } };
}

export async function getAdminById(id) {
  const menu = await menusRepository.findAdminById(id);
  if (!menu) throw AppError.notFound('Menu tidak ditemukan');
  return menu;
}

async function assertCategoryExists(categoryId) {
  if (!(await categoriesService.findById(categoryId))) {
    throw AppError.badRequest('Kategori tidak ditemukan', [
      { field: 'categoryId', message: 'Kategori tidak ditemukan' },
    ]);
  }
}

const toRow = (data) => ({
  categoryId: data.categoryId,
  name: data.name,
  description: emptyToNull(data.description),
  price: data.price,
  imageUrl: emptyToNull(data.imageUrl),
  isAvailable: data.isAvailable,
});

export async function create(data) {
  await assertCategoryExists(data.categoryId);
  const id = await menusRepository.insert(toRow(data));
  invalidateChatContext();
  return menusRepository.findAdminById(id);
}

export async function update(id, data) {
  await getAdminById(id);
  await assertCategoryExists(data.categoryId);
  await menusRepository.update(id, toRow(data));
  invalidateChatContext();
  return menusRepository.findAdminById(id);
}

export async function setAvailability(id, isAvailable) {
  await getAdminById(id);
  await menusRepository.setAvailability(id, isAvailable);
  invalidateChatContext();
  return menusRepository.findAdminById(id);
}

export async function remove(id) {
  await getAdminById(id);
  await menusRepository.softDelete(id);
  invalidateChatContext();
  return null;
}
