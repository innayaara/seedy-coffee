import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import Container from '@/components/layout/Container';
import PageIntro from '@/components/layout/PageIntro';
import AsyncView from '@/components/feedback/AsyncView';
import EmptyState from '@/components/feedback/EmptyState';
import { SkeletonGrid } from '@/components/feedback/Skeleton';
import Button from '@/components/ui/Button';
import Pagination from '@/components/ui/Pagination';
import CategoryPills from '@/features/menu/components/CategoryPills';
import ProductCard from '@/features/menu/components/ProductCard';
import { useMenus } from '@/features/menu/hooks';

const PAGE_SIZE = 12;

/** Katalog menu. Filter tersimpan di URL (?q=&kategori=&halaman=) sehingga bisa dibagikan dan dipakai tombol Back. */
export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const categoryId = Number(params.get('kategori')) || undefined;
  const page = Math.max(1, Number(params.get('halaman')) || 1);

  const [searchText, setSearchText] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  if (q !== syncedQ) {
    // URL berubah dari luar (mis. pencarian di navbar): selaraskan isi input
    setSyncedQ(q);
    setSearchText(q);
  }

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  };

  const query = useMenus({ categoryId, search: q || undefined, page, limit: PAGE_SIZE });

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    update({ q: searchText.trim() || undefined, halaman: undefined });
  };

  return (
    <Container className="py-10 sm:py-14">
      <PageIntro
        eyebrow="Menu Kami"
        title="Pilih Favoritmu."
        description="Seluruh sajian Seedy Coffee. Tambahkan ke keranjang, lalu pesan langsung dari mejamu."
      />

      <div className="mt-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <CategoryPills
          value={categoryId}
          onChange={(id) => update({ kategori: id ? String(id) : undefined, halaman: undefined })}
        />
        <form onSubmit={submitSearch} role="search" className="flex gap-2 lg:w-80">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari menu…"
              aria-label="Cari menu"
              className="field-input rounded-full pl-10"
            />
          </div>
          <Button type="submit" size="md">
            Cari
          </Button>
        </form>
      </div>

      {q && (
        <p className="mt-5 flex items-center gap-2 text-sm text-cocoa">
          Hasil untuk “{q}”
          <button
            type="button"
            onClick={() => update({ q: undefined, halaman: undefined })}
            className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-xs hover:bg-sand-deep"
          >
            <X className="size-3" /> Hapus
          </button>
        </p>
      )}

      <div className="mt-8">
        <AsyncView
          query={query}
          loading={<SkeletonGrid count={8} />}
          isEmpty={(data) => data.items.length === 0}
          empty={
            <EmptyState
              title="Menu tidak ditemukan"
              description={
                q || categoryId
                  ? 'Coba kata kunci atau kategori lain.'
                  : 'Menu akan tampil di sini setelah ditambahkan oleh admin.'
              }
              action={
                (q || categoryId) && (
                  <Button variant="secondary" onClick={() => setParams(new URLSearchParams())}>
                    Reset filter
                  </Button>
                )
              }
            />
          }
        >
          {(data) => (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {data.items.map((menu) => (
                  <ProductCard key={menu.id} menu={menu} />
                ))}
              </div>
              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                onChange={(p) => update({ halaman: p > 1 ? String(p) : undefined })}
              />
            </>
          )}
        </AsyncView>
      </div>
    </Container>
  );
}
