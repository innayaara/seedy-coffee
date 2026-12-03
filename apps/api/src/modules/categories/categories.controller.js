import { created, ok } from '../../utils/response.js';
import * as categoriesService from './categories.service.js';

export const listPublic = async (_req, res) => ok(res, await categoriesService.listPublic());

// ---- Admin ----
export const listAdmin = async (_req, res) => ok(res, await categoriesService.listAdmin());
export const create = async (req, res) =>
  created(res, await categoriesService.create(req.validated.body));
export const update = async (req, res) =>
  ok(res, await categoriesService.update(req.validated.params.id, req.validated.body));
export const remove = async (req, res) =>
  ok(res, await categoriesService.remove(req.validated.params.id));
