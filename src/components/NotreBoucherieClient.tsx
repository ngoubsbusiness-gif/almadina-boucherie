'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { StoreSettingsDTO } from '../lib/types';

export function NotreBoucherieClient({
  settings,
}: {
  settings: StoreSettingsDTO;
}) {
  const pillars = [
    {
      num: '01.',
      title: 'La passion du métier',
      body: 'Le travail de la viande demande précision, respect du produit et régularité. Chaque pièce est préparée à la main au comptoir avec un soin constant.',
    },
    {
      num: '02.',
      title: 'La sélection des produits',
      body: 'Nos arrivages quotidiens privilégient la fraîcheur, la texture et le persillage pour répondre aussi bien aux repas de tous les jours qu’aux grandes tables.',
    },
    {
      num: '03.',
      title: 'L’exigence de qualité',
      body: 'De l’atelier de découpe à la mise en barquette sous film scellé, la chaîne du froid et l’hygiène guident chacune de nos étapes.',
    },
    {
      num: '04.',
      title: 'L’attention portée aux clients',
      body: 'Conseils de cuisson, préparations personnalisées, commandes sur mesure et accueil soigné : votre satisfaction reste notre priorité.',
    },
  ];

  return (
    <div className="bg-[#0B0B0C] text-[#F7F4EE]">
      {/* Hero Header */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
                LA MAISON AL MADINA
              </p>
              <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-[#F7F4EE] text-balance sm:text-5xl">
                {settings.storyTitle}
              </h1>
              <p className="mt-6 text-base leading-relaxed text-[#F7F4EE]/80">
                {settings.storyBody}
              </p>
              {settings.storyNote && (
                <p className="mt-4 border-t border-white/10 pt-4 text-xs text-[#DFC07C]/80">
                  {settings.storyNote}
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/produits"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0B0C] hover:bg-[#DFC07C]"
                >
                  Découvrir la boutique
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-sm border border-[#C9A45C]/45 px-6 text-sm font-medium text-[#DFC07C] hover:bg-[#C9A45C]/10"
                >
                  Nous rendre visite
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65 }}
              className="grid grid-cols-2 gap-4 lg:col-span-6"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#141312]">
                <Image
                  src="/assets/aistudio/711588497_122117045282983939_6432155884738051354_n_746d5a9d.jpg"
                  alt="Façade de jour Boucherie Al Madina"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#141312] sm:translate-y-6">
                <Image
                  src="/assets/aistudio/710755037_122117003816983939_5727654323787302152_n_21e0d5e7.jpg"
                  alt="Façade de nuit Boucherie Al Madina"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pillars on Warm Ivory */}
      <section className="bg-[#F7F4EE] py-20 text-[#141312]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5B22]">
              NOS VALEURS
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#141312] sm:text-4xl">
              Une approche artisanale à chaque étape
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-7"
              >
                <p className="font-serif text-2xl font-semibold text-[#141312]">
                  <span className="mr-3 text-[#7A5B22]">{pillar.num}</span>
                  {pillar.title}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#141312]/75">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Craftsmanship Showcase */}
      <section className="bg-[#141312] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image
                src="/assets/aistudio/alma7_66c8f34b.jpg"
                alt="Pièce de bœuf signée Al Madina"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image
                src="/assets/generated/artisan_butcher_block_1796381187704.jpg"
                alt="Travail de précision du maître boucher"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
