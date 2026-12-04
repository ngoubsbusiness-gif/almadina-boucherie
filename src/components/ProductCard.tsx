'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { ProductDTO } from '../lib/types';
import { formatPriceFcfa, formatQuantityLabel } from '../lib/format';
import { useCart } from './CartContext';

interface ProductCardProps {
  product: ProductDTO;
  variant?: 'dark' | 'light';
}

export function ProductCard({ product, variant = 'dark' }: ProductCardProps) {
  const { addItem } = useCart();
  const step = product.isWeighted ? product.stepWeightKg || 0.5 : 1;
  const minQty = product.isWeighted ? product.minWeightKg || 0.5 : 1;
  const [quantity, setQuantity] = useState<number>(minQty);
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isLight = variant === 'light';
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        pricePerUnit: product.pricePerUnit,
        unitLabel: product.unitLabel,
        isWeighted: product.isWeighted,
        quantity,
        image: product.images[0],
      },
      true
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex flex-col overflow-hidden rounded-sm border transition-shadow duration-200 ${
        isLight
          ? 'border-[#141312]/12 bg-[#EFEAE0] text-[#141312] hover:shadow-lg'
          : 'border-[#C9A45C]/15 bg-[#141312] text-[#F7F4EE] hover:border-[#C9A45C]/35'
      }`}
    >
      <Link
        href={`/produits/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0B0C]"
      >
        {!imgError ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B1917] to-[#0B0B0C] p-6 text-center">
            <span className="font-serif text-lg text-[#DFC07C]">{product.name}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div
            className={`flex items-center gap-2 text-xs ${
              isLight ? 'text-[#2D221B]/70' : 'text-[#DFC07C]/80'
            }`}
          >
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{outOfStock ? 'Rupture temporaire' : 'Disponible'}</span>
            {product.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Démo</span>
              </>
            )}
          </div>

          <Link href={`/produits/${product.slug}`}>
            <h3
              className={`mt-2 font-serif text-xl font-semibold leading-snug transition-colors ${
                isLight
                  ? 'text-[#141312] group-hover:text-[#7A5B22]'
                  : 'text-[#F7F4EE] group-hover:text-[#DFC07C]'
              }`}
            >
              {product.name}
            </h3>
          </Link>

          <p
            className={`mt-2 line-clamp-2 text-sm leading-relaxed ${
              isLight ? 'text-[#141312]/70' : 'text-[#F7F4EE]/65'
            }`}
          >
            {product.description}
          </p>
        </div>

        <div className="mt-5 border-t border-current/10 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span
                className={`text-lg font-semibold tabular-nums ${
                  isLight ? 'text-[#141312]' : 'text-[#DFC07C]'
                }`}
              >
                {formatPriceFcfa(product.pricePerUnit)}
              </span>
              <span
                className={`ml-1 text-xs ${
                  isLight ? 'text-[#141312]/60' : 'text-[#F7F4EE]/55'
                }`}
              >
                / {product.unitLabel}
              </span>
            </div>

            <span
              className={`text-xs tabular-nums ${
                isLight ? 'text-[#141312]/60' : 'text-[#F7F4EE]/55'
              }`}
            >
              Total: {formatPriceFcfa(product.pricePerUnit * quantity)}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div
              className={`flex h-10 items-center border ${
                isLight
                  ? 'border-[#141312]/20 bg-[#F7F4EE]'
                  : 'border-white/15 bg-[#0B0B0C]'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.max(minQty, Math.round((q - step) * 10) / 10))
                }
                aria-label="Réduire la quantité"
                className="flex h-full w-8 items-center justify-center opacity-75 hover:opacity-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[3.75rem] px-1 text-center text-xs font-medium tabular-nums">
                {formatQuantityLabel(quantity, product.unitLabel)}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.round((q + step) * 10) / 10)
                }
                aria-label="Augmenter la quantité"
                className="flex h-full w-8 items-center justify-center opacity-75 hover:opacity-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-sm px-4 text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                outOfStock
                  ? 'cursor-not-allowed bg-neutral-700 text-neutral-400'
                  : added
                    ? 'bg-emerald-700 text-white'
                    : isLight
                      ? 'bg-[#141312] text-[#F7F4EE] hover:bg-[#2D221B]'
                      : 'bg-[#C9A45C] text-[#0B0B0C] hover:bg-[#DFC07C]'
              }`}
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Ajouté
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Ajouter
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
