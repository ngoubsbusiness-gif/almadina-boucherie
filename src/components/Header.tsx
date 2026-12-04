'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useCart } from './CartContext';

const NAV_LINKS = [
  { href: '/', label: 'Accueil' },
  { href: '/notre-boucherie', label: 'Notre boucherie' },
  { href: '/produits', label: 'Nos produits' },
  { href: '/#engagements', label: 'Nos engagements' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer, isSearchOpen, openSearch, closeSearch } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    closeSearch();
    router.push(q ? `/produits?q=${encodeURIComponent(q)}` : '/produits');
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled || pathname !== '/'
            ? 'bg-[#0B0B0C]/95 backdrop-blur-md border-b border-[#C9A45C]/15'
            : 'bg-gradient-to-b from-[#0B0B0C]/90 via-[#0B0B0C]/55 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark & Crest */}
          <Link
            href="/"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
          >
            <span className="relative h-10 w-10 overflow-hidden rounded-full border border-[#C9A45C]/60 bg-white">
              <Image
                src="/assets/aistudio/logoalmadina_caba3403.jpg"
                alt="Logo Al Madina Boucherie"
                fill
                sizes="40px"
                referrerPolicy="no-referrer"
                className="object-contain p-0.5"
              />
            </span>
            <span className="font-serif text-xl font-semibold tracking-[0.14em] text-[#DFC07C]">
              AL MADINA
            </span>
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#F7F4EE]/85"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href.replace('/#', '/'));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#DFC07C] ${
                    active ? 'text-[#DFC07C]' : ''
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-0 right-0 h-px bg-[#C9A45C]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Search, Cart Counter, Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Rechercher un produit"
              className="flex h-10 w-10 items-center justify-center rounded-md text-[#F7F4EE]/85 transition-colors hover:bg-white/5 hover:text-[#DFC07C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Ouvrir le panier (${totalCount} articles)`}
              className="relative flex h-10 items-center gap-1.5 rounded-md px-2.5 text-[#F7F4EE]/85 transition-colors hover:bg-white/5 hover:text-[#DFC07C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
            >
              <ShoppingBag className="h-4 w-4" />
              <motion.span
                key={totalCount}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.18 }}
                className="tabular-nums text-xs font-semibold text-[#DFC07C]"
              >
                {totalCount}
              </motion.span>
            </button>

            <Link
              href="/commande"
              className="hidden sm:inline-flex h-10 items-center justify-center rounded-sm bg-[#C9A45C] px-5 text-xs font-semibold tracking-wide text-[#0B0B0C] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#DFC07C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC07C]"
            >
              Commander
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="flex h-10 w-10 items-center justify-center rounded-md text-[#F7F4EE] lg:hidden hover:bg-white/5"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-18 z-30 border-b border-[#C9A45C]/20 bg-[#0B0B0C]/98 px-6 py-6 backdrop-blur-lg lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-white/5 text-base font-medium text-[#F7F4EE] hover:text-[#DFC07C]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center border-b border-white/5 text-sm text-[#F7F4EE]/60 hover:text-[#DFC07C]"
              >
                Espace administration
              </Link>
              <Link
                href="/commande"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-4 flex min-h-[46px] items-center justify-center rounded-sm bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0B0C]"
              >
                Commander maintenant
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-24 backdrop-blur-sm"
            onClick={closeSearch}
          >
            <motion.form
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSearchSubmit}
              className="w-full max-w-xl rounded-md border border-[#C9A45C]/30 bg-[#141312] p-4 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <Search className="h-5 w-5 text-[#C9A45C]" />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher une pièce, entrecôte, agneau, gambas..."
                  className="w-full bg-transparent py-2 text-base text-[#F7F4EE] placeholder:text-[#F7F4EE]/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Fermer la recherche"
                  className="p-2 text-[#F7F4EE]/60 hover:text-[#F7F4EE]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-3 flex justify-end border-t border-white/10 pt-3">
                <button
                  type="submit"
                  className="rounded-sm bg-[#C9A45C] px-5 py-2 text-xs font-semibold text-[#0B0B0C] hover:bg-[#DFC07C]"
                >
                  Rechercher
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
