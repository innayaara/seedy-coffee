import { useEffect } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import AssistantWidget from '@/features/assistant/components/AssistantWidget';
import { useCartStore } from '@/features/cart/cart.store';
import AnnouncementBar from './AnnouncementBar';
import Footer from './Footer';
import Navbar from './Navbar';

/** Membaca nomor meja dari QR Code (`?meja=12`) dan menyimpannya di keranjang. */
function useTableFromQuery() {
  const [searchParams] = useSearchParams();
  const setTableNumber = useCartStore((s) => s.setTableNumber);
  const meja = searchParams.get('meja');

  useEffect(() => {
    if (meja) setTableNumber(meja.slice(0, 10));
  }, [meja, setTableNumber]);
}

/** Pindah halaman: gulir ke atas, atau ke elemen `#id` bila URL memakai hash (mis. /#lokasi). */
function useScrollOnNavigate() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash, key]);
}

export default function CustomerLayout() {
  useTableFromQuery();
  useScrollOnNavigate();

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AssistantWidget />
    </div>
  );
}
