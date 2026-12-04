'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from './CartContext';
import { formatPriceFcfa, formatQuantityLabel } from '../lib/format';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    subtotal,
    settings,
    updateQuantity,
    removeItem,
  } = useCart();

  const deliveryFee = settings?.deliveryFee ?? 2000;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 35000;
  const qualifiesFree = subtotal >= freeThreshold;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const effectiveFee = items.length === 0 || qualifiesFree ? 0 : deliveryFee;
  const total = subtotal + effectiveFee;
  const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            aria-label="Votre panier"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#C9A45C]/25 bg-[#141312] text-[#F7F4EE] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#DFC07C]">
                  Votre sélection
                </h2>
                <p className="mt-0.5 text-xs text-[#F7F4EE]/60">
                  {items.length === 0
                    ? 'Panier vide'
                    : `${items.length} article${items.length > 1 ? 's' : ''} sélectionné${items.length > 1 ? 's' : ''}`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Fermer le panier"
                className="flex h-10 w-10 items-center justify-center rounded-md text-[#F7F4EE]/70 transition-colors hover:bg-white/5 hover:text-[#F7F4EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-white/10 bg-[#0B0B0C]/60 px-6 py-3">
                <p className="text-xs text-[#F7F4EE]/75">
                  {qualifiesFree
                    ? 'Livraison offerte débloquée pour cette commande.'
                    : `Plus que ${formatPriceFcfa(remainingForFree)} pour bénéficier de la livraison offerte.`}
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#C9A45C] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-10 w-10 text-[#C9A45C]/50" />
                  <p className="mt-4 font-serif text-xl text-[#F7F4EE]">
                    Votre panier est vide
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#F7F4EE]/60">
                    Parcourez notre sélection bouchère et composez votre commande sur mesure.
                  </p>
                  <Link
                    href="/produits"
                    onClick={closeDrawer}
                    className="mt-6 rounded-sm bg-[#C9A45C] px-6 py-3 text-xs font-semibold text-[#0B0B0C] hover:bg-[#DFC07C]"
                  >
                    Découvrir la boutique
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-white/10">
                  {items.map((item) => {
                    const step = item.isWeighted ? 0.5 : 1;
                    const lineTotal = Math.round(item.pricePerUnit * item.quantity);
                    return (
                      <li key={item.productId} className="flex gap-4 py-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-[#0B0B0C]">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="80px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs text-[#C9A45C]">{item.category}</p>
                              <Link
                                href={`/produits/${item.slug}`}
                                onClick={closeDrawer}
                                className="text-sm font-medium text-[#F7F4EE] hover:text-[#DFC07C]"
                              >
                                {item.name}
                              </Link>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.productId)}
                              aria-label={`Supprimer ${item.name}`}
                              className="p-1 text-[#F7F4EE]/45 hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-white/15 bg-[#0B0B0C]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.productId, item.quantity - step)
                                }
                                aria-label="Diminuer la quantité"
                                className="flex h-8 w-8 items-center justify-center text-[#F7F4EE]/80 hover:text-[#DFC07C]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[4.25rem] px-2 text-center text-xs tabular-nums text-[#F7F4EE]">
                                {formatQuantityLabel(item.quantity, item.unitLabel)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.productId, item.quantity + step)
                                }
                                aria-label="Augmenter la quantité"
                                className="flex h-8 w-8 items-center justify-center text-[#F7F4EE]/80 hover:text-[#DFC07C]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold tabular-nums text-[#DFC07C]">
                              {formatPriceFcfa(lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-white/10 bg-[#0B0B0C] px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#F7F4EE]/70">
                    <span>Sous-total</span>
                    <span className="tabular-nums">{formatPriceFcfa(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#F7F4EE]/70">
                    <span>Livraison estimée</span>
                    <span className="tabular-nums">
                      {effectiveFee === 0 ? 'Offerte' : formatPriceFcfa(effectiveFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold text-[#DFC07C]">
                    <span>Total estimé</span>
                    <span className="tabular-nums">{formatPriceFcfa(total)}</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <Link
                    href="/commande"
                    onClick={closeDrawer}
                    className="flex min-h-[46px] items-center justify-center rounded-sm bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC07C]"
                  >
                    Valider ma commande
                  </Link>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="min-h-[40px] text-xs text-[#F7F4EE]/60 hover:text-[#F7F4EE]"
                  >
                    Continuer mes achats
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
