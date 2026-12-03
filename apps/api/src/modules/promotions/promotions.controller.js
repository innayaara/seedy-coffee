import { created, ok } from '../../utils/response.js';
import * as promotionsService from './promotions.service.js';

export const listActive = async (_req, res) => ok(res, await promotionsService.listActive());

// ---- Admin ----
export const listAdmin = async (_req, res) => ok(res, await promotionsService.listAdmin());
export const create = async (req, res) =>
  created(res, await promotionsService.create(req.validated.body));
export const update = async (req, res) =>
  ok(res, await promotionsService.update(req.validated.params.id, req.validated.body));
export const remove = async (req, res) =>
  ok(res, await promotionsService.remove(req.validated.params.id));
