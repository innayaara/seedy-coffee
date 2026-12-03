export type OrderStatus = 'pending' | 'processing' | 'ready' | 'completed' | 'cancelled';
export type OrderType = 'dine_in' | 'takeaway';

export interface OrderItem {
  menuId: number;
  menuName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  notes?: string | null;
}

export interface Order {
  id?: number; // hanya ada di respons dashboard
  orderCode: string;
  customerName: string;
  customerPhone?: string | null;
  orderType: OrderType;
  tableNumber?: string | null;
  notes?: string | null;
  totalAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  handledBy?: number | null;
  handledByName?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone?: string;
  orderType: OrderType;
  tableNumber?: string;
  notes?: string;
  items: { menuId: number; quantity: number; notes?: string }[];
}

export interface DashboardOrderParams {
  status?: OrderStatus;
  search?: string;
  dateFrom?: string; // YYYY-MM-DD (zona waktu usaha)
  dateTo?: string;
  sort?: 'newest' | 'oldest';
  page?: number;
  limit?: number;
}

/** Jumlah pesanan aktif per status (lencana tab dashboard staf). */
export interface OrderSummary {
  pending: number;
  processing: number;
  ready: number;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  processing: 'Diproses',
  ready: 'Siap',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export const FINAL_ORDER_STATUSES: OrderStatus[] = ['completed', 'cancelled'];

/**
 * Cermin aturan backend (apps/api/src/modules/orders/orderStatus.js) hanya untuk UX,
 * misalnya menampilkan tombol aksi. Backend tetap menjadi penentu akhir.
 */
export const NEXT_ORDER_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['ready', 'cancelled'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
};

/** Teks status untuk pelanggan (lebih ramah daripada label staf). */
export const CUSTOMER_STATUS_TEXT: Record<OrderStatus, { title: string; description: string }> = {
  pending: { title: 'Pesanan diterima', description: 'Menunggu dikonfirmasi oleh barista.' },
  processing: { title: 'Sedang disiapkan', description: 'Barista sedang menyiapkan pesananmu.' },
  ready: {
    title: 'Siap!',
    description: 'Pesananmu sudah siap. Silakan ambil atau tunggu diantar ke meja.',
  },
  completed: { title: 'Selesai', description: 'Terima kasih sudah memesan di Seedy Coffee.' },
  cancelled: {
    title: 'Dibatalkan',
    description: 'Pesanan ini dibatalkan. Hubungi kasir jika ada pertanyaan.',
  },
};

/** Urutan tahap yang ditampilkan pada progres pelacakan (tanpa 'cancelled'). */
export const PROGRESS_STEPS: OrderStatus[] = ['pending', 'processing', 'ready', 'completed'];
