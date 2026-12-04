'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCart } from './CartContext';
import { PRODUCT_CATEGORIES } from '../lib/types';

export function Footer() {
  const { settings } = useCart();

  const whatsappHref = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`
    : 'https://wa.me/221770000000';

  const instagramHref =
    settings?.instagramUrl || 'https://www.instagram.com/almadina_boucherie/';

  return (
    <footer className="border-t border-[#C9A45C]/20 bg-[#0B0B0C] text-[#F7F4EE]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="relative h-12 w-12 overflow-hidden rounded-full border border-[#C9A45C]/60 bg-white">
                <Image
                  src="/assets/aistudio/logoalmadina_caba3403.jpg"
                  alt="Logo Al Madina Boucherie"
                  fill
                  sizes="48px"
                  referrerPolicy="no-referrer"
                  className="object-contain p-0.5"
                />
              </span>
              <span className="font-serif text-2xl font-semibold tracking-[0.12em] text-[#DFC07C]">
                AL MADINA
              </span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-[#F7F4EE]/65">
              {settings?.tagline ||
                "L'excellence de la viande, le goût de l'exception."}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Al Madina Boucherie"
                className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C9A45C]/30 text-[#DFC07C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0B0C]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Al Madina Boucherie"
                className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C9A45C]/30 text-[#DFC07C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0B0C]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#DFC07C]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F4EE]/70">
              <li>
                <Link href="/" className="hover:text-[#DFC07C]">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/notre-boucherie" className="hover:text-[#DFC07C]">
                  Notre boucherie
                </Link>
              </li>
              <li>
                <Link href="/produits" className="hover:text-[#DFC07C]">
                  La boutique
                </Link>
              </li>
              <li>
                <Link href="/commande" className="hover:text-[#DFC07C]">
                  Commander & Suivi
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#DFC07C]">
                  Contact & Accès
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#F7F4EE]/50 hover:text-[#DFC07C]">
                  Espace administration
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#DFC07C]">
              Nos rayons
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F4EE]/70">
              {PRODUCT_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/produits?categorie=${encodeURIComponent(category)}`}
                    className="hover:text-[#DFC07C]"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#DFC07C]">
              Coordonnées
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F7F4EE]/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" />
                <span>
                  {settings?.address ||
                    'Adresse officielle à renseigner dans l’espace administration'}
                  {settings?.city ? `, ${settings.city}` : ''}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C9A45C]" />
                <span>{settings?.phone || '+221 77 000 00 00'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C9A45C]" />
                <span className="truncate">
                  {settings?.email || 'contact@almadinaboucherie.example'}
                </span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#F7F4EE]/45">
              Catalogue de démonstration — tarifs et coordonnées éditables en administration.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#F7F4EE]/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Al Madina Boucherie. Tous droits réservés.</p>
          <div className="flex flex-wrap gap-6">
            <Link href="/informations-legales#mentions" className="hover:text-[#DFC07C]">
              Mentions légales
            </Link>
            <Link
              href="/informations-legales#confidentialite"
              className="hover:text-[#DFC07C]"
            >
              Politique de confidentialité
            </Link>
            <Link href="/informations-legales#cgv" className="hover:text-[#DFC07C]">
              Conditions générales de vente
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
