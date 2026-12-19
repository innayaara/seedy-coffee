
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DrinkSize = 'regular' | 'large';
export type SugarLevel = 'normal' | 'less';
export type IceLevel = 'normal' | 'less';

export interface CartItem {
  cartItemId: string;
  menuId: number;
  name: string;
  price: number; // Harga satuan setelah tambahan ukuran
  imageUrl: string | null;
  quantity: number;
  notes: string;
  size: DrinkSize | null;
  sugarLevel: SugarLevel | null;
  iceLevel: IceLevel | null;
}

export type CartItemInput = Omit<
  CartItem,
  | 'cartItemId'
  | 'quantity'
  | 'notes'
  | 'size'
  | 'sugarLevel'
  | 'iceLevel'
> &
  Partial<Pick<CartItem, 'size' | 'sugarLevel' | 'iceLevel'>>;

interface CartState {
  items: CartItem[];
  /** Nomor meja dari QR Code (?meja=12). */
  tableNumber: string;

  addItem: (item: CartItemInput, quantity?: number, notes?: string) => void;
  updateQuantity: (cartItemId: string | number, quantity: number) => void;
  updateNotes: (cartItemId: string | number, notes: string) => void;
  removeItem: (cartItemId: string | number) => void;
  removeItems: (menuIds: number[]) => void;
  setTableNumber: (tableNumber: string) => void;
  clear: () => void;
}

const LARGE_PRICE_EXTRA = 5000;

const createCartItemId = (
  menuId: number,
  size: DrinkSize | null,
  sugarLevel: SugarLevel | null,
  iceLevel: IceLevel | null,
) => JSON.stringify([menuId, size, sugarLevel, iceLevel]);

const matchesItem = (item: CartItem, id: string | number) =>
  typeof id === 'number' ? item.menuId === id : item.cartItemId === id;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      tableNumber: '',

      addItem: (item, quantity = 1, notes = '') =>
        set((state) => {
          const size = item.size ?? null;
          const sugarLevel = item.sugarLevel ?? null;
          const iceLevel = item.iceLevel ?? null;

          const cartItemId = createCartItemId(
            item.menuId,
            size,
            sugarLevel,
            iceLevel,
          );

          const unitPrice =
            item.price + (size === 'large' ? LARGE_PRICE_EXTRA : 0);

          const existing = state.items.find(
            (i) => i.cartItemId === cartItemId,
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.cartItemId === cartItemId
                  ? {
                      ...i,
                      name: item.name,
                      price: unitPrice,
                      imageUrl: item.imageUrl,
                      quantity: Math.min(99, i.quantity + quantity),
                      notes: notes || i.notes,
                    }
                  : i,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...item,
                cartItemId,
                price: unitPrice,
                quantity: Math.min(99, Math.max(1, quantity)),
                notes,
                size,
                sugarLevel,
                iceLevel,
              },
            ],
          };
        }),

      updateQuantity: (cartItemId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => !matchesItem(i, cartItemId))
              : state.items.map((i) =>
                  matchesItem(i, cartItemId)
                    ? { ...i, quantity: Math.min(99, quantity) }
                    : i,
                ),
        })),

      updateNotes: (cartItemId, notes) =>
        set((state) => ({
          items: state.items.map((i) =>
            matchesItem(i, cartItemId) ? { ...i, notes } : i,
          ),
        })),

      removeItem: (cartItemId) =>
        set((state) => ({
          items: state.items.filter((i) => !matchesItem(i, cartItemId)),
        })),

      removeItems: (menuIds) =>
        set((state) => ({
          items: state.items.filter((i) => !menuIds.includes(i.menuId)),
        })),

      setTableNumber: (tableNumber) => set({ tableNumber }),

      clear: () => set({ items: [] }),
    }),
    {
      name: 'seedy-cart',
      version: 1,
      migrate: (persistedState) => {
        const state = persistedState as Partial<CartState>;

        return {
          ...state,
          items: (state.items ?? []).map((item) => ({
            ...item,
            cartItemId:
              item.cartItemId ??
              createCartItemId(
                item.menuId,
                item.size ?? null,
                item.sugarLevel ?? null,
                item.iceLevel ?? null,
              ),
            size: item.size ?? null,
            sugarLevel: item.sugarLevel ?? null,
            iceLevel: item.iceLevel ?? null,
          })),
        };
      },
    },
  ),
);

export const selectTotalItems = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectEstimatedTotal = (state: CartState) =>
  state.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
