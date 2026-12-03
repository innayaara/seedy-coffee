import { beforeEach, describe, expect, it } from 'vitest';
import { selectEstimatedTotal, selectTotalItems, useCartStore } from './cart.store';

const kopi = { menuId: 1, name: 'Kopi', price: 20000, imageUrl: null };
const roti = { menuId: 2, name: 'Roti', price: 15000, imageUrl: null };

describe('cart store', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [], tableNumber: '' });
  });

  it('menambah item baru dan menggabungkan item yang sama', () => {
    const { addItem } = useCartStore.getState();
    addItem(kopi);
    addItem(kopi, 2);
    addItem(roti);
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(2);
    expect(items.find((i) => i.menuId === 1)?.quantity).toBe(3);
  });

  it('menghitung total item dan perkiraan total', () => {
    const { addItem } = useCartStore.getState();
    addItem(kopi, 2);
    addItem(roti, 1);
    expect(selectTotalItems(useCartStore.getState())).toBe(3);
    expect(selectEstimatedTotal(useCartStore.getState())).toBe(55000);
  });

  it('membatasi jumlah maksimal 99 per menu (batas API)', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(kopi, 98);
    addItem(kopi, 5);
    expect(useCartStore.getState().items[0].quantity).toBe(99);
    updateQuantity(1, 500);
    expect(useCartStore.getState().items[0].quantity).toBe(99);
  });

  it('jumlah <= 0 menghapus item; catatan dan hapus massal bekerja', () => {
    const { addItem, updateQuantity, updateNotes, removeItems } = useCartStore.getState();
    addItem(kopi);
    addItem(roti);
    updateNotes(1, 'less sugar');
    expect(useCartStore.getState().items[0].notes).toBe('less sugar');
    updateQuantity(1, 0);
    expect(useCartStore.getState().items.map((i) => i.menuId)).toEqual([2]);
    removeItems([2]);
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('menyimpan keranjang ke localStorage', () => {
    useCartStore.getState().addItem(kopi);
    expect(localStorage.getItem('seedy-cart')).toContain('Kopi');
  });
});
