import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  menuId: number;
  name: string;
  price: number; // hanya untuk tampilan; total resmi selalu dihitung server
  imageUrl: string | null;
  quantity: number;
  notes: string;
}

interface CartState {
  items: CartItem[];
  /** Nomor meja dari QR Code (`?meja=12`), boleh diubah pelanggan di checkout. */
  tableNumber: string;
  addItem: (item: Omit<CartItem, 'quantity' | 'notes'>, quantity?: number, notes?: string) => void;
  updateQuantity: (menuId: number, quantity: number) => void;
  updateNotes: (menuId: number, notes: string) => void;
  removeItem: (menuId: number) => void;
  removeItems: (menuIds: number[]) => void;
  setTableNumber: (tableNumber: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      tableNumber: '',

      addItem: (item, quantity = 1, notes = '') =>
        set((state) => {
          const existing = state.items.find((i) => i.menuId === item.menuId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.menuId === item.menuId
                  ? {
                      ...i,
                      // harga & nama diperbarui dari data terbaru; jumlah dibatasi 99 (batas API)
                      name: item.name,
                      price: item.price,
                      imageUrl: item.imageUrl,
                      quantity: Math.min(99, i.quantity + quantity),
                      notes: notes || i.notes,
                    }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: Math.min(99, quantity), notes }] };
        }),

      updateQuantity: (menuId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.menuId !== menuId)
              : state.items.map((i) =>
                  i.menuId === menuId ? { ...i, quantity: Math.min(99, quantity) } : i,
                ),
        })),

      updateNotes: (menuId, notes) =>
        set((state) => ({
          items: state.items.map((i) => (i.menuId === menuId ? { ...i, notes } : i)),
        })),

      removeItem: (menuId) =>
        set((state) => ({ items: state.items.filter((i) => i.menuId !== menuId) })),

      removeItems: (menuIds) =>
        set((state) => ({ items: state.items.filter((i) => !menuIds.includes(i.menuId)) })),

      setTableNumber: (tableNumber) => set({ tableNumber }),

      clear: () => set({ items: [] }),
    }),
    { name: 'seedy-cart' },
  ),
);

export const selectTotalItems = (state: CartState) =>
  state.items.reduce((sum, i) => sum + i.quantity, 0);

export const selectEstimatedTotal = (state: CartState) =>
  state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
