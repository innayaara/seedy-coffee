import { api } from '@/lib/apiClient';
import type {
  CreateOrderInput,
  DashboardOrderParams,
  Order,
  OrderStatus,
  OrderSummary,
} from './types';

// --- Publik (pelanggan) ---
export const createOrder = (input: CreateOrderInput) => api.post<Order>('/orders', input);

export const getOrderByCode = (orderCode: string) =>
  api.get<Order>(`/orders/${encodeURIComponent(orderCode)}`);

// --- Dashboard (staf dan admin) ---
export const getDashboardOrders = (params: DashboardOrderParams = {}) =>
  api.getList<Order>('/dashboard/orders', { ...params });

export const getOrderSummary = () => api.get<OrderSummary>('/dashboard/orders/summary');

export const getDashboardOrder = (id: number) => api.get<Order>(`/dashboard/orders/${id}`);

export const updateOrderStatus = (id: number, status: OrderStatus) =>
  api.patch<Order>(`/dashboard/orders/${id}/status`, { status });
