'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { ProductDTO } from '../lib/types';
import { formatPriceFcfa, formatQuantityLabel } from '../lib/format';
import { useCart } from './CartContext';
import { ProductCard } from './ProductCard';

interface ProductDetailClientProps {
  product: ProductDTO;
  relatedProducts: ProductDTO[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const step = product.isWeighted ? product.stepWeightKg || 0.5 : 1;
  const minQty = product.isWeighted ? product.minWeightKg || 0.5 : 1;
  const presets = product.isWeighted ? [0.5, 1, 1.5, 2, 3] : [1, 2, 3, 4];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState<number>(minQty);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const outOfStock = product.stock <= 0;
  const computedTotal = Math.round(product.pricePerUnit * quantity);

  const handleAdd = (goToCheckout = false) => {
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
      !goToCheckout
    );
    if (goToCheckout) {
      router.push('/commande');
      return;
    }
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div className="bg-[#F7F4EE] text-[#141312]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <Link
          href="/produits"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#141312]/70 hover:text-[#7A5B22]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la boutique
        </Link>

        {/* Contiguous Purchase Module */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <motion.div
              key={selectedImageIdx}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#141312]"
            >
              <Image
                src={product.images[selectedImageIdx] || product.images[0]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </motion.div>

            {product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`relative aspect-[4/3] overflow-hidden rounded-sm border-2 transition-all ${
                      selectedImageIdx === idx
                        ? 'border-[#C9A45C]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} vue ${idx + 1}`}
                      fill
                      sizes="150px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Sticky Purchase Details */}
          <div className="lg:col-span-5">
            <div className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#7A5B22]">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.meatType}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {outOfStock
                    ? 'Rupture temporaire'
                    : `${product.stock} en stock`}
                </span>
              </div>

              <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#141312] sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-5 flex items-baseline gap-2 border-b border-[#141312]/12 pb-5">
                <span className="text-2xl font-semibold tabular-nums text-[#141312]">
                  {formatPriceFcfa(product.pricePerUnit)}
                </span>
                <span className="text-sm text-[#141312]/65">
                  / {product.unitLabel}
                </span>
              </div>

              {product.isDemo && (
                <p className="mt-3 text-xs text-[#141312]/60">
                  Tarif indicatif de démonstration — modifiable à tout moment depuis l&apos;administration.
                </p>
              )}

              <p className="mt-5 text-sm leading-relaxed text-[#141312]/80">
                {product.description}
              </p>

              {/* Weight / Quantity Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-semibold text-[#141312]">
                  <span>
                    {product.isWeighted ? 'Choisir le poids souhaité' : 'Choisir la quantité'}
                  </span>
                  <span className="tabular-nums text-[#7A5B22]">
                    {formatQuantityLabel(quantity, product.unitLabel)}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {presets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setQuantity(val)}
                      className={`min-h-[38px] rounded-sm border px-3.5 text-xs font-semibold tabular-nums transition-colors ${
                        quantity === val
                          ? 'border-[#141312] bg-[#141312] text-[#DFC07C]'
                          : 'border-[#141312]/20 bg-[#F7F4EE] text-[#141312] hover:border-[#141312]'
                      }`}
                    >
                      {formatQuantityLabel(val, product.unitLabel)}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border border-[#141312]/20 bg-[#F7F4EE] p-1">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.max(minQty, Math.round((q - step) * 10) / 10)
                      )
                    }
                    aria-label="Diminuer la quantité"
                    className="flex h-10 w-10 items-center justify-center text-[#141312] hover:bg-[#EFEAE0]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums text-[#141312]">
                    {formatQuantityLabel(quantity, product.unitLabel)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.round((q + step) * 10) / 10)
                    }
                    aria-label="Augmenter la quantité"
                    className="flex h-10 w-10 items-center justify-center text-[#141312] hover:bg-[#EFEAE0]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Auto-calculated Total */}
              <div className="mt-6 flex items-center justify-between border-t border-[#141312]/12 pt-5">
                <span className="text-sm font-medium text-[#141312]/75">
                  Prix total calculé
                </span>
                <span className="text-2xl font-semibold tabular-nums text-[#141312]">
                  {formatPriceFcfa(computedTotal)}
                </span>
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleAdd(false)}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 text-sm font-semibold transition-colors ${
                    outOfStock
                      ? 'cursor-not-allowed bg-neutral-400 text-neutral-700'
                      : addedFeedback
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#141312] text-[#DFC07C] hover:bg-[#2D221B]'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" />
                      Ajouté au panier
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Ajouter au panier
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleAdd(true)}
                  className="flex min-h-[46px] items-center justify-center rounded-sm border border-[#141312]/30 bg-transparent px-6 text-sm font-semibold text-[#141312] transition-colors hover:bg-[#141312]/5"
                >
                  Commander immédiatement
                </button>
              </div>

              {/* Preparation Info */}
              <div className="mt-7 border-t border-[#141312]/12 pt-5">
                <h2 className="font-serif text-lg font-semibold text-[#141312]">
                  Préparation & Conseils de cuisson
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#141312]/75">
                  {product.preparationInfo}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-[#141312]/12 pt-14">
            <h2 className="font-serif text-3xl font-semibold text-[#141312]">
              Complétez votre sélection
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} variant="light" />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
