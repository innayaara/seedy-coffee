export interface Category {
  id: number;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Menu {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;
  price: number; // rupiah, tanpa desimal
  imageUrl: string | null;
  isAvailable: boolean;
}

export interface MenuListParams {
  categoryId?: number;
  search?: string;
  page?: number;
  limit?: number;
}
