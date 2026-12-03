import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import AsyncView from '@/components/feedback/AsyncView';
import EmptyState from '@/components/feedback/EmptyState';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination from '@/components/ui/Pagination';
import SmartImage from '@/components/ui/SmartImage';
import Switch from '@/components/ui/Switch';
import { toast } from '@/components/ui/toast.store';
import { useAdminCategories } from '@/features/admin/categories/hooks';
import MenuFormModal from '@/features/admin/menus/components/MenuFormModal';
import {
  useAdminMenus,
  useDeleteMenu,
  useToggleMenuAvailability,
} from '@/features/admin/menus/hooks';
import type { Menu } from '@/features/menu/types';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage } from '@/lib/errorMessages';
import { formatRupiah } from '@/lib/formatRupiah';

const PAGE_SIZE = 15;

export default function MenusPage() {
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Menu | null | undefined>(undefined); // undefined = modal tertutup
  const [deleting, setDeleting] = useState<Menu | null>(null);

  const search = useDebounce(searchText.trim());
  const categories = useAdminCategories();
  const query = useAdminMenus({ categoryId, search: search || undefined, page, limit: PAGE_SIZE });
  const toggle = useToggleMenuAvailability();
  const remove = useDeleteMenu();

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(`"${deleting.name}" dihapus`);
        setDeleting(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
        setDeleting(null);
      },
    });
  };

  return (
    <section>
      <PageHeader
        title="Menu"
        description="Kelola menu, harga, foto, dan ketersediaan."
        actions={
          <Button onClick={() => setEditing(null)}>
            <Plus className="size-3.5" /> Tambah menu
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 rounded-2xl border border-line bg-foam p-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs text-cocoa">
          Kategori
          <select
            value={categoryId ?? ''}
            onChange={(e) => {
              setCategoryId(e.target.value ? Number(e.target.value) : undefined);
              setPage(1);
            }}
            className="field-input"
          >
            <option value="">Semua kategori</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs text-cocoa">
          Cari nama menu
          <input
            type="search"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            placeholder="Ketik nama menu…"
            className="field-input"
          />
        </label>
      </div>

      <AsyncView
        query={query}
        isEmpty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            title="Belum ada menu"
            description={
              search || categoryId
                ? 'Tidak ada menu yang cocok dengan filter.'
                : 'Mulai dengan menambahkan menu pertama.'
            }
            action={
              !search &&
              !categoryId && <Button onClick={() => setEditing(null)}>Tambah menu</Button>
            }
          />
        }
      >
        {(data) => (
          <>
            <div className="overflow-x-auto rounded-2xl border border-line bg-foam">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead className="border-b border-line text-xs text-cocoa">
                  <tr>
                    <th className="px-4 py-3 font-medium">Menu</th>
                    <th className="px-4 py-3 font-medium">Kategori</th>
                    <th className="px-4 py-3 text-right font-medium">Harga</th>
                    <th className="px-4 py-3 font-medium">Tersedia</th>
                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.items.map((menu) => (
                    <tr key={menu.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <SmartImage
                            src={menu.imageUrl}
                            alt=""
                            className="size-12 shrink-0 rounded-lg"
                          />
                          <div className="min-w-0">
                            <p className="font-medium">{menu.name}</p>
                            {menu.description && (
                              <p className="max-w-xs truncate text-xs text-cocoa">
                                {menu.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-cocoa">{menu.categoryName}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatRupiah(menu.price)}
                      </td>
                      <td className="px-4 py-3">
                        <Switch
                          checked={menu.isAvailable}
                          label={`Ketersediaan ${menu.name}`}
                          disabled={toggle.isPending && toggle.variables?.id === menu.id}
                          onChange={(isAvailable) =>
                            toggle.mutate(
                              { id: menu.id, isAvailable },
                              { onError: (error) => toast.error(getErrorMessage(error)) },
                            )
                          }
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Ubah ${menu.name}`}
                            onClick={() => setEditing(menu)}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Hapus ${menu.name}`}
                            onClick={() => setDeleting(menu)}
                          >
                            <Trash2 className="size-3.5 text-red-800" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.meta.page}
              limit={data.meta.limit}
              total={data.meta.total}
              onChange={setPage}
            />
          </>
        )}
      </AsyncView>

      <MenuFormModal
        open={editing !== undefined}
        menu={editing ?? null}
        onClose={() => setEditing(undefined)}
      />

      <ConfirmDialog
        open={deleting !== null}
        danger
        title="Hapus menu?"
        message={
          <>
            Menu <strong>{deleting?.name}</strong> tidak akan tampil lagi di katalog. Riwayat
            pesanan yang memuat menu ini tetap utuh.
          </>
        }
        confirmLabel="Ya, hapus"
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}
