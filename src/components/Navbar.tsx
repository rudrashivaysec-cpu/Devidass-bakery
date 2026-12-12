import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import { LocalizedContent } from '../data/translations';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigate?: () => void;
  t: LocalizedContent['nav'];
}

export function Navbar({ cartCount, onOpenCart, onNavigate, t }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: t.home, href: '#home' },
    { label: t.menu, href: '#menu' },
    { label: t.occasions, href: '#order' },
    { label: t.services, href: '#booking' },
    { label: t.visit, href: '#visit' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF9F6]/90 dark:bg-[#120D0B]/90 backdrop-blur-md border-b border-[#E6E0D8] dark:border-[#2E221D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          onClick={() => onNavigate?.()}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#1F1613] dark:text-[#FAF9F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
        >
          {STORE_INFO.brandShort}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#574942] dark:text-[#CFC4BC]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => onNavigate?.()}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#1F1613] dark:hover:text-[#FAF9F6] border-b border-transparent hover:border-amber-600 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#1F1613] dark:bg-amber-600 text-[#FAF9F6] text-sm font-semibold hover:bg-[#3A2923] dark:hover:bg-amber-500 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#120D0B]"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400 dark:text-white" aria-hidden="true" />
            <span>{t.orderBag}</span>
            {cartCount > 0 && (
              <span className="tabular-nums text-amber-300 dark:text-amber-100 font-bold">
                ({cartCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#EFECE6] dark:hover:bg-[#241B17] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#E6E0D8] dark:border-[#2E221D] bg-[#FAF9F6] dark:bg-[#120D0B] px-4 py-3 space-y-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                setMobileOpen(false);
                onNavigate?.();
              }}
              className="block px-3 py-2.5 rounded-lg text-base font-medium text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#F1ECE4] dark:hover:bg-[#1E1613] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
