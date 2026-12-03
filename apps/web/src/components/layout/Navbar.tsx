import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ClipboardList, Menu as MenuIcon, Search, ShoppingBag, X } from 'lucide-react';
import { PATHS } from '@/app/paths';
import { SITE } from '@/content/siteContent';
import { selectTotalItems, useCartStore } from '@/features/cart/cart.store';
import LinkButton from '@/components/ui/LinkButton';

const NAV_LINKS = [
  { to: PATHS.home, label: 'Beranda', end: true },
  { to: PATHS.menu, label: 'Menu', end: false },
  { to: `${PATHS.home}#promosi`, label: 'Promosi', hash: true },
  { to: `${PATHS.home}#tentang`, label: 'Tentang Kami', hash: true },
  { to: `${PATHS.home}#lokasi`, label: 'Lokasi', hash: true },
] as const;

const linkBase = 'text-[0.8rem] tracking-wide transition-colors hover:text-caramel';

const iconButton =
  'relative inline-flex size-9 items-center justify-center rounded-full text-espresso transition-colors hover:bg-espresso/5';

export default function Navbar() {
  const navigate = useNavigate();
  const totalItems = useCartStore(selectTotalItems);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `${PATHS.menu}?q=${encodeURIComponent(q)}` : PATHS.menu);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link
          to={PATHS.home}
          className="leading-none"
          aria-label={`${SITE.brand.name}, ke beranda`}
        >
          <span className="block font-serif text-2xl font-semibold tracking-[0.2em]">
            {SITE.brand.wordmark}
          </span>
          <span className="mt-1 block text-[0.52rem] tracking-[0.28em] text-caramel uppercase">
            {SITE.brand.subtitle}
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((link) =>
            'hash' in link ? (
              <Link key={link.to} to={link.to} className={linkBase}>
                {link.label}
              </Link>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `${linkBase} ${isActive ? 'text-caramel' : ''}`}
              >
                {link.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className={iconButton}
            aria-label="Cari menu"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="size-[1.1rem]" />
          </button>
          <Link
            to={PATHS.track}
            className={iconButton}
            aria-label="Lacak pesanan"
            title="Lacak pesanan"
          >
            <ClipboardList className="size-[1.1rem]" />
          </Link>
          <Link to={PATHS.cart} className={iconButton} aria-label={`Keranjang, ${totalItems} item`}>
            <ShoppingBag className="size-[1.1rem]" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-caramel text-[0.6rem] font-semibold text-white">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>
          {/* Pembungkus: kelas `hidden` pada tombol itu sendiri kalah oleh `inline-flex` bawaan buttonClasses */}
          <span className="ml-2 hidden sm:block">
            <LinkButton to={PATHS.menu} size="md" className="uppercase">
              Pesan Sekarang
            </LinkButton>
          </span>
          <button
            type="button"
            className={`${iconButton} lg:hidden`}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submitSearch} role="search" className="border-t border-line/60 bg-cream">
          <div className="mx-auto flex max-w-7xl gap-2 px-4 py-3 sm:px-6 lg:px-10">
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kopi, minuman, atau makanan…"
              aria-label="Kata kunci pencarian menu"
              className="field-input"
            />
            <button
              type="submit"
              className="rounded-full bg-espresso px-5 text-xs font-medium text-cream"
            >
              Cari
            </button>
          </div>
        </form>
      )}

      {menuOpen && (
        <nav className="border-t border-line/60 bg-cream lg:hidden" aria-label="Navigasi seluler">
          <ul className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm hover:bg-espresso/5"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to={PATHS.track}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm hover:bg-espresso/5"
              >
                Lacak Pesanan
              </Link>
            </li>
            <li className="pt-2 sm:hidden">
              <LinkButton
                to={PATHS.menu}
                size="lg"
                className="w-full uppercase"
                onClick={() => setMenuOpen(false)}
              >
                Pesan Sekarang
              </LinkButton>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
