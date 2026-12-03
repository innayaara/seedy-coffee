import { ok } from '../../utils/response.js';
import * as businessInfoService from './business-info.service.js';

export const getPublic = async (_req, res) => ok(res, await businessInfoService.getPublic());

// ---- Admin ----
export const update = async (req, res) =>
  ok(res, await businessInfoService.update(req.validated.body));
