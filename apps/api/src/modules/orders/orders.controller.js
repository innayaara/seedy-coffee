import { created, ok, paginated } from '../../utils/response.js';
import * as ordersService from './orders.service.js';

// ---- Publik ----
export const create = async (req, res) =>
  created(res, await ordersService.create(req.validated.body));

export const getByCode = async (req, res) =>
  ok(res, await ordersService.getByCode(req.validated.params.orderCode));

// ---- Dashboard ----
export const listForDashboard = async (req, res) => {
  const { items, meta } = await ordersService.listForDashboard(req.validated.query);
  return paginated(res, items, meta);
};

export const getSummary = async (_req, res) => ok(res, await ordersService.getSummary());

export const getById = async (req, res) =>
  ok(res, await ordersService.getById(req.validated.params.id));

export const updateStatus = async (req, res) =>
  ok(
    res,
    await ordersService.updateStatus(
      req.validated.params.id,
      req.validated.body.status,
      req.user.id,
    ),
  );
