import { created, ok, paginated } from '../../utils/response.js';
import * as menusService from './menus.service.js';

export const listPublic = async (req, res) => {
  const { items, meta } = await menusService.listPublic(req.validated.query);
  return paginated(res, items, meta);
};

export const getPublic = async (req, res) =>
  ok(res, await menusService.getPublicById(req.validated.params.id));

// ---- Admin ----
export const listAdmin = async (req, res) => {
  const { items, meta } = await menusService.listAdmin(req.validated.query);
  return paginated(res, items, meta);
};
export const getAdmin = async (req, res) =>
  ok(res, await menusService.getAdminById(req.validated.params.id));
export const create = async (req, res) =>
  created(res, await menusService.create(req.validated.body));
export const update = async (req, res) =>
  ok(res, await menusService.update(req.validated.params.id, req.validated.body));
export const setAvailability = async (req, res) =>
  ok(
    res,
    await menusService.setAvailability(req.validated.params.id, req.validated.body.isAvailable),
  );
export const remove = async (req, res) =>
  ok(res, await menusService.remove(req.validated.params.id));
