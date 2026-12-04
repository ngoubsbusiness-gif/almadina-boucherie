'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Instagram, MessageCircle } from 'lucide-react';
import type { ProductDTO, StoreSettingsDTO } from '../lib/types';
import { ProductCard } from './ProductCard';

interface HomePageClientProps {
  featuredProducts: ProductDTO[];
  settings: StoreSettingsDTO;
}

const CATEGORY_CARDS = [
  {
    name: 'Bœuf',
    subtitle: 'Entrecôtes persillées & pièces nobles',
    image: '/assets/aistudio/alma7_66c8f34b.jpg',
  },
  {
    name: 'Veau',
    subtitle: 'Côtes premières & tendreté fine',
    image: '/assets/generated/category_veal_chops_1796381186734.jpg',
  },
  {
    name: 'Agneau',
    subtitle: 'Carrés parés & côtelettes',
    image: '/assets/generated/category_lamb_rack_1796381186715.jpg',
  },
  {
    name: 'Mouton',
    subtitle: 'Gigots & pièces de réception',
    image: '/assets/generated/artisan_butcher_block_1796381187704.jpg',
  },
  {
    name: 'Volaille',
    subtitle: 'Cuisses sélection & découpes fraîches',
    image: '/assets/aistudio/alma1_1147d3c3.jpg',
  },
  {
    name: 'Viandes marinées',
    subtitle: 'Brochettes & préparations aux épices',
    image: '/assets/generated/category_marinated_cuts_1796381185965.jpg',
  },
  {
    name: 'Autres produits',
    subtitle: 'Gambas décortiquées & spécialités maison',
    image: '/assets/aistudio/alma4_d1213e99.jpg',
  },
];

const COMMITMENTS = [
  {
    num: '01.',
    title: 'Sélection rigoureuse',
    body: 'Des viandes et produits choisis chaque matin pour leur fraîcheur, leur tenue et la finesse de leur grain.',
  },
  {
    num: '02.',
    title: 'Découpe sur mesure',
    body: 'Parage précis et portions ajustées au gramme près selon vos recettes, grillades ou réceptions.',
  },
  {
    num: '03.',
    title: 'Chaîne du froid maîtrisée',
    body: 'Conditionnement soigné sous film alimentaire et conservation contrôlée jusqu’à votre table.',
  },
  {
    num: '04.',
    title: 'Préparation à la demande',
    body: 'Commandez en ligne ou sur WhatsApp pour un retrait express en boutique ou une livraison dédiée.',
  },
];

const INSTAGRAM_POSTS = [
  {
    src: '/assets/aistudio/alma7_66c8f34b.jpg',
    caption: 'Pièce signature sculptée au comptoir Al Madina',
  },
  {
    src: '/assets/aistudio/alma6_5cdd7657.jpg',
    caption: 'Merguez artisanales et découpes du jour',
  },
  {
    src: '/assets/aistudio/alma8_47b3685c.jpg',
    caption: 'Barquettes de bœuf préparées chaque matin',
  },
  {
    src: '/assets/aistudio/alma4_d1213e99.jpg',
    caption: 'Gambas semi-décortiquées calibre royal',
  },
  {
    src: '/assets/aistudio/alma5_84c25793.jpg',
    caption: 'Spécialités panées maison prêtes à dorer',
  },
  {
    src: '/assets/aistudio/alma2_04526729.jpg',
    caption: 'Gambas décortiquées prêtes à cuisiner',
  },
];

export function HomePageClient({ featuredProducts, settings }: HomePageClientProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`;

  return (
    <div className="bg-[#0B0B0C] text-[#F7F4EE]">
      {/* 1. HERO IMMERSIF */}
      <section
        ref={heroRef}
        className="relative flex min-h-[86vh] items-center overflow-hidden bg-[#0B0B0C]"
      >
        <motion.div
          style={{ y: heroImageY }}
          className="absolute inset-0 -top-8 -bottom-8"
        >
          <Image
            src="/assets/generated/hero_prime_cuts_1796381186083.jpg"
            alt="Sélection de viandes nobles Al Madina Boucherie"
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/95 via-[#0B0B0C]/70 to-[#0B0B0C]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C]/40" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium tracking-[0.22em] text-[#DFC07C]">
              BOUCHERIE ARTISANALE HAUT DE GAMME
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#F7F4EE] text-balance sm:text-5xl lg:text-6xl">
              L&apos;excellence de la viande, le goût de l&apos;exception.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F7F4EE]/80 sm:text-lg">
              Pièces maturées, découpes bouchères sur mesure, volailles sélectionnées et
              préparations marinées maison préparées avec soin chez Al Madina.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/produits"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-[#C9A45C] px-7 text-sm font-semibold text-[#0B0B0C] transition-all duration-150 hover:bg-[#DFC07C]"
              >
                Découvrir nos produits
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/commande"
                className="inline-flex min-h-[48px] items-center justify-center rounded-sm border border-[#C9A45C]/50 bg-[#0B0B0C]/55 px-7 text-sm font-medium text-[#DFC07C] backdrop-blur-xs transition-colors duration-150 hover:border-[#DFC07C] hover:bg-[#C9A45C]/10"
              >
                Commander maintenant
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. CATÉGORIES DE PRODUITS (Warm Ivory Surface) */}
      <section className="bg-[#F7F4EE] py-20 text-[#141312] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col justify-between gap-6 border-b border-[#141312]/10 pb-8 md:flex-row md:items-end"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5B22]">
                NOS RAYONS
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#141312] text-balance sm:text-4xl">
                Chaque découpe, préparée avec justesse
              </h2>
            </div>
            <Link
              href="/produits"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#141312] hover:text-[#7A5B22]"
            >
              Voir tout le catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_CARDS.map((cat, idx) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                className={idx === 0 ? 'sm:col-span-2' : ''}
              >
                <Link
                  href={`/produits?categorie=${encodeURIComponent(cat.name)}`}
                  className="group relative flex aspect-[4/3] h-full w-full items-end overflow-hidden rounded-sm bg-[#141312]"
                >
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes={idx === 0 ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 100vw, 25vw'}
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="relative z-10 w-full p-6">
                    <p className="text-xs text-[#DFC07C]">{cat.subtitle}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <h3 className="font-serif text-2xl font-semibold text-[#F7F4EE]">
                        {cat.name}
                      </h3>
                      <ArrowRight className="h-4 w-4 text-[#DFC07C] transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. NOS INCONTOURNABLES (Deep Charcoal) */}
      <section className="bg-[#0B0B0C] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
                NOS INCONTOURNABLES
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F7F4EE] text-balance sm:text-4xl">
                Les pièces les plus plébiscitées
              </h2>
              <p className="mt-2 text-xs text-[#F7F4EE]/55">
                Catalogue de démonstration — tarifs indicatifs modifiables depuis l&apos;espace administration.
              </p>
            </div>
            <Link
              href="/produits"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#DFC07C] hover:text-[#F7F4EE]"
            >
              Explorer la boutique
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} variant="dark" />
            ))}
          </div>
        </div>
      </section>

      {/* 4. L'EXCELLENCE AU QUOTIDIEN & SAVOIR-FAIRE (Warm Ivory Split) */}
      <section id="engagements" className="bg-[#F7F4EE] py-20 text-[#141312] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 gap-4 lg:col-span-6"
            >
              <div className="relative min-h-[360px] overflow-hidden rounded-sm bg-[#141312] lg:h-full">
                <Image
                  src="/assets/generated/artisan_butcher_block_1796381187704.jpg"
                  alt="Découpe artisanale au couteau chez Al Madina"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="relative min-h-[360px] overflow-hidden rounded-sm bg-[#141312] lg:h-full">
                <Image
                  src="/assets/aistudio/710755037_122117003816983939_5727654323787302152_n_21e0d5e7.jpg"
                  alt="Façade illuminée de la Boucherie Al Madina"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5B22]">
                SAVOIR-FAIRE ARTISANAL
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#141312] text-balance sm:text-4xl">
                L&apos;excellence au quotidien
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#141312]/75">
                {settings.storyBody}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {COMMITMENTS.map((item) => (
                  <div
                    key={item.num}
                    className="border-t border-[#141312]/15 pt-4"
                  >
                    <p className="font-serif text-lg font-semibold text-[#141312]">
                      <span className="mr-2 text-[#7A5B22]">{item.num}</span>
                      {item.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#141312]/70">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/notre-boucherie"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#141312] px-6 text-sm font-semibold text-[#F7F4EE] transition-colors hover:bg-[#2D221B]"
                >
                  Découvrir la maison Al Madina
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. GALERIE INSTAGRAM @almadina_boucherie */}
      <section className="bg-[#141312] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
                SUR INSTAGRAM
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F7F4EE] sm:text-4xl">
                @almadina_boucherie
              </h2>
              <p className="mt-2 text-sm text-[#F7F4EE]/65">
                Nos étals du jour, découpes signatures et arrivages frais en direct de la boutique.
              </p>
            </div>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#C9A45C]/45 px-5 text-xs font-semibold text-[#DFC07C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0B0C]"
            >
              <Instagram className="h-4 w-4" />
              Suivre sur Instagram
            </a>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {INSTAGRAM_POSTS.map((post) => (
              <a
                key={post.src}
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-sm bg-[#0B0B0C]"
              >
                <Image
                  src={post.src}
                  alt={post.caption}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-black/15 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <p className="text-xs leading-snug text-[#F7F4EE]">{post.caption}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. APPEL À L'ACTION COMMANDE */}
      <section className="bg-[#0B0B0C] py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="rounded-sm border border-[#C9A45C]/25 bg-[#141312] px-6 py-14 sm:px-12">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
              COMMANDE SUR MESURE
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#F7F4EE] text-balance sm:text-4xl">
              Préparez votre table avec les plus belles pièces du comptoir
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#F7F4EE]/70 sm:text-base">
              Commandez directement en ligne avec choix du créneau ou transmettez votre sélection
              en un clic sur WhatsApp.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/produits"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#C9A45C] px-7 text-sm font-semibold text-[#0B0B0C] hover:bg-[#DFC07C]"
              >
                Composer mon panier
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-sm border border-[#C9A45C]/45 px-7 text-sm font-medium text-[#DFC07C] hover:bg-[#C9A45C]/10"
              >
                <MessageCircle className="h-4 w-4" />
                Commander sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
