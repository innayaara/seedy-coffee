
import Joi from 'joi';
import { ORDER_STATUS, ORDER_TYPE } from '../../config/constants.js';
import { paginationQuery } from '../../utils/commonValidators.js';
import { ORDER_CODE_PATTERN } from './orderCode.js';

const statuses = Object.values(ORDER_STATUS);

export const createOrderBody = Joi.object({
  customerName: Joi.string().trim().min(2).max(100).required(),
  customerPhone: Joi.string()
    .trim()
    .pattern(/^\+?\d{8,15}$/)
    .allow('', null),
  orderType: Joi.string()
    .valid(...Object.values(ORDER_TYPE))
    .required(),
  tableNumber: Joi.string().trim().max(10).allow('', null),
  notes: Joi.string().trim().max(255).allow('', null),
  items: Joi.array()
    .items(
      Joi.object({
        menuId: Joi.number().integer().positive().required(),
        quantity: Joi.number().integer().min(1).max(99).required(),
        size: Joi.string().valid('regular', 'large').allow(null),
        sugarLevel: Joi.string().valid('normal', 'less').allow(null),
        iceLevel: Joi.string().valid('normal', 'less').allow(null),
        notes: Joi.string().trim().max(255).allow('', null),
      }),
    )
    .min(1)
    .max(50)
    .required(),
})
  .when(Joi.object({ orderType: ORDER_TYPE.DINE_IN }).unknown(), {
    then: Joi.object({ tableNumber: Joi.string().trim().min(1).max(10).required() }),
  });

export const orderCodeParams = Joi.object({
  orderCode: Joi.string().pattern(ORDER_CODE_PATTERN).required().messages({
    'string.pattern.base': 'Format kode pesanan tidak valid',
  }),
});

const dateOnly = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/);

export const dashboardListQuery = Joi.object({
  status: Joi.string().valid(...statuses),
  search: Joi.string().trim().max(60),
  dateFrom: dateOnly,
  dateTo: dateOnly,
  sort: Joi.string().valid('newest', 'oldest').default('newest'),
  ...paginationQuery,
});

export const updateStatusBody = Joi.object({
  status: Joi.string()
    .valid(...statuses)
    .required(),
});
