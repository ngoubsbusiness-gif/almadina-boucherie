'use client';

import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { PRODUCT_CATEGORIES, type ProductDTO } from '../lib/types';
import { ProductCard } from './ProductCard';

interface ShopClientProps {
  initialProducts: ProductDTO[];
  initialCategory: string;
  initialQuery: string;
}

export function ShopClient({
  initialProducts,
  initialCategory,
  initialQuery,
}: ShopClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || 'Toutes'
  );
  const [selectedMeatType, setSelectedMeatType] = useState('Tous');
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [sortBy, setSortBy] = useState<'popularity' | 'price_asc' | 'price_desc'>(
    'popularity'
  );
  const [query, setQuery] = useState(initialQuery || '');

  const meatTypes = useMemo(() => {
    const set = new Set<string>(['Tous']);
    for (const p of initialProducts) {
      set.add(p.meatType);
    }
    return Array.from(set);
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialProducts.filter((item) => {
      if (selectedCategory !== 'Toutes' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedMeatType !== 'Tous' && item.meatType !== selectedMeatType) {
        return false;
      }
      if (item.pricePerUnit > maxPrice) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.category} ${item.meatType} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.pricePerUnit - b.pricePerUnit);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.pricePerUnit - a.pricePerUnit);
    }
    return [...list].sort((a, b) => b.popularity - a.popularity);
  }, [
    initialProducts,
    selectedCategory,
    selectedMeatType,
    maxPrice,
    sortBy,
    query,
  ]);

  const resetFilters = () => {
    setSelectedCategory('Toutes');
    setSelectedMeatType('Tous');
    setMaxPrice(20000);
    setSortBy('popularity');
    setQuery('');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#141312]">
      {/* Header Banner */}
      <section className="bg-[#0B0B0C] py-16 text-[#F7F4EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
            LA BOUTIQUE AL MADINA
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#F7F4EE] sm:text-5xl">
            Nos viandes & préparations
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F7F4EE]/70">
            Sélectionnez vos pièces au kilogramme ou à la barquette. Les tarifs affichés
            correspondent au catalogue de démonstration et sont ajustables à tout moment depuis
            l&apos;espace administration.
          </p>
        </div>
      </section>

      {/* Filter & Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#141312]/12 pb-6">
          {['Toutes', ...PRODUCT_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] rounded-sm px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#141312] text-[#DFC07C]'
                    : 'bg-[#EFEAE0] text-[#141312]/75 hover:bg-[#141312]/10 hover:text-[#141312]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search + Secondary Filters */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-sm border border-[#141312]/10 bg-[#EFEAE0] p-4 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#141312]/45" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher entrecôte, agneau, poulet, gambas..."
              className="h-10 w-full rounded-sm border border-[#141312]/15 bg-[#F7F4EE] pr-8 pl-9 text-sm text-[#141312] placeholder:text-[#141312]/45 focus:border-[#7A5B22] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#141312]/50 hover:text-[#141312]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <label htmlFor="meat-filter" className="sr-only">
              Type de produit
            </label>
            <select
              id="meat-filter"
              value={selectedMeatType}
              onChange={(e) => setSelectedMeatType(e.target.value)}
              className="h-10 w-full rounded-sm border border-[#141312]/15 bg-[#F7F4EE] px-3 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
            >
              {meatTypes.map((type) => (
                <option key={type} value={type}>
                  Type : {type}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="price-filter" className="sr-only">
              Prix maximum
            </label>
            <select
              id="price-filter"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="h-10 w-full rounded-sm border border-[#141312]/15 bg-[#F7F4EE] px-3 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
            >
              <option value={20000}>Tous les prix</option>
              <option value={5000}>Jusqu&apos;à 5 000 FCFA</option>
              <option value={8000}>Jusqu&apos;à 8 000 FCFA</option>
              <option value={10000}>Jusqu&apos;à 10 000 FCFA</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="sort-filter" className="sr-only">
              Trier par
            </label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popularity' | 'price_asc' | 'price_desc')
              }
              className="h-10 w-full rounded-sm border border-[#141312]/15 bg-[#F7F4EE] px-3 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
            >
              <option value="popularity">Popularité</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Results Meta */}
        <div className="mt-6 flex items-center justify-between text-xs text-[#141312]/65">
          <p className="tabular-nums">
            {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} affiché
            {filteredProducts.length > 1 ? 's' : ''}
          </p>
          {(selectedCategory !== 'Toutes' ||
            selectedMeatType !== 'Tous' ||
            maxPrice < 20000 ||
            query) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-[#7A5B22] hover:underline"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Réinitialiser les filtres
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-sm border border-[#141312]/12 bg-[#EFEAE0] px-6 py-16 text-center">
            <p className="font-serif text-2xl text-[#141312]">
              Aucun produit ne correspond à cette sélection
            </p>
            <p className="mt-2 text-sm text-[#141312]/65">
              Essayez de modifier votre recherche ou d&apos;élargir vos filtres.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-sm bg-[#141312] px-6 py-3 text-xs font-semibold text-[#F7F4EE]"
            >
              Afficher tout le catalogue
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="light" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
