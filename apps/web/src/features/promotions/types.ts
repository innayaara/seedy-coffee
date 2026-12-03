export interface Promotion {
  id: number;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}
