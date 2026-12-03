import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import PageIntro from '@/components/layout/PageIntro';
import Button from '@/components/ui/Button';
import { useRecentOrders } from '@/features/orders/recentOrders.store';

const ORDER_CODE = /^SDY-[A-Z0-9]{6}$/;

/** Lacak pesanan lewat kode. Pesanan terbaru di perangkat ini ditampilkan agar tidak perlu mengetik ulang. */
export default function TrackOrderPage() {
  const navigate = useNavigate();
  const recent = useRecentOrders((s) => s.codes);
  const forget = useRecentOrders((s) => s.remove);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!ORDER_CODE.test(normalized)) {
      setError('Format kode tidak valid. Contoh: SDY-7K2M9Q');
      return;
    }
    navigate(PATHS.orderStatus(normalized));
  };

  return (
    <Container className="max-w-2xl py-10 sm:py-14">
      <PageIntro
        eyebrow="Lacak Pesanan"
        title="Sudah pesan?"
        description="Masukkan kode pesananmu untuk melihat statusnya secara langsung."
      />

      <form onSubmit={submit} noValidate className="mt-8 rounded-2xl bg-foam p-6">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Kode pesanan</span>
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(null);
            }}
            placeholder="SDY-XXXXXX"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={11}
            className="field-input font-mono tracking-widest uppercase"
          />
          {error && (
            <span role="alert" className="block text-xs text-red-800">
              {error}
            </span>
          )}
        </label>
        <Button type="submit" size="lg" className="mt-4 w-full uppercase">
          Lacak
        </Button>
      </form>

      {recent.length > 0 && (
        <section className="mt-8" aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-sm font-semibold">
            Pesanan terbaru di perangkat ini
          </h2>
          <ul className="mt-3 space-y-2">
            {recent.map((orderCode) => (
              <li
                key={orderCode}
                className="flex items-center justify-between rounded-xl bg-foam px-4 py-3"
              >
                <Link
                  to={PATHS.orderStatus(orderCode)}
                  className="font-mono text-sm tracking-widest hover:underline"
                >
                  {orderCode}
                </Link>
                <button
                  type="button"
                  onClick={() => forget(orderCode)}
                  className="text-xs text-cocoa hover:text-espresso"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
