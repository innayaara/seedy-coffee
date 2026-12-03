import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createOrder,
  getDashboardOrder,
  getDashboardOrders,
  getOrderByCode,
  getOrderSummary,
  updateOrderStatus,
} from './api';
import { FINAL_ORDER_STATUSES } from './types';
import type { DashboardOrderParams, OrderStatus } from './types';

const ORDER_POLL_INTERVAL_MS = 10_000;

export const orderKeys = {
  byCode: (code: string) => ['orders', 'code', code] as const,
  dashboardList: (params: DashboardOrderParams) => ['orders', 'dashboard', 'list', params] as const,
  dashboardDetail: (id: number) => ['orders', 'dashboard', 'detail', id] as const,
};

export const useCreateOrder = () => useMutation({ mutationFn: createOrder });

/** Polling status pesanan tiap 10 detik, berhenti setelah pesanan selesai/dibatalkan. */
export const useOrderStatus = (orderCode: string) =>
  useQuery({
    queryKey: orderKeys.byCode(orderCode),
    queryFn: () => getOrderByCode(orderCode),
    enabled: orderCode.length > 0,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && FINAL_ORDER_STATUSES.includes(status) ? false : ORDER_POLL_INTERVAL_MS;
    },
  });

export const useDashboardOrders = (params: DashboardOrderParams = {}) =>
  useQuery({
    queryKey: orderKeys.dashboardList(params),
    queryFn: () => getDashboardOrders(params),
    refetchInterval: ORDER_POLL_INTERVAL_MS,
    placeholderData: keepPreviousData,
  });

export const useOrderSummary = () =>
  useQuery({
    queryKey: ['orders', 'dashboard', 'summary'] as const,
    queryFn: getOrderSummary,
    refetchInterval: ORDER_POLL_INTERVAL_MS,
  });

export const useDashboardOrder = (id: number) =>
  useQuery({
    queryKey: orderKeys.dashboardDetail(id),
    queryFn: () => getDashboardOrder(id),
    enabled: Number.isInteger(id) && id > 0,
  });

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders', 'dashboard'] }),
  });
};
