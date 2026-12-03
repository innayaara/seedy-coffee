import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_RECENT = 5;

interface RecentOrdersState {
  /** Kode pesanan terbaru milik perangkat ini (disimpan di localStorage), agar pelanggan mudah melacak lagi. */
  codes: string[];
  add: (orderCode: string) => void;
  remove: (orderCode: string) => void;
}

export const useRecentOrders = create<RecentOrdersState>()(
  persist(
    (set) => ({
      codes: [],
      add: (orderCode) =>
        set((state) => ({
          codes: [orderCode, ...state.codes.filter((c) => c !== orderCode)].slice(0, MAX_RECENT),
        })),
      remove: (orderCode) =>
        set((state) => ({ codes: state.codes.filter((c) => c !== orderCode) })),
    }),
    { name: 'seedy-recent-orders' },
  ),
);
