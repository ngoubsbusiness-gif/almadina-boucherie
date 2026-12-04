'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from './CartContext';
import { formatPriceFcfa, formatQuantityLabel } from '../lib/format';
import {
  ORDER_STATUS_LABELS,
  type OrderDTO,
  type OrderStatus,
} from '../lib/types';

const DELIVERY_SLOTS = [
  "Aujourd'hui · Matin (09h00 – 12h00)",
  "Aujourd'hui · Après-midi (14h00 – 18h00)",
  'Demain · Matin (09h00 – 12h00)',
  'Demain · Après-midi (14h00 – 18h00)',
  'Autre créneau (préciser en instructions)',
];

export function CheckoutClient() {
  const { items, subtotal, settings, updateQuantity, removeItem, clearCart } =
    useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'livraison' | 'retrait'>(
    'livraison'
  );
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState(settings?.city || 'Dakar');
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDTO | null>(null);
  const [whatsappHref, setWhatsappHref] = useState('');

  // Order tracking state
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<{
    orderNumber: string;
    status: OrderStatus;
    deliveryMethod: string;
    deliverySlot: string;
    total: number;
    createdAt: string;
    items: Array<{
      name: string;
      quantity: number;
      unitLabel: string;
      lineTotal: number;
    }>;
  } | null>(null);

  const baseFee = settings?.deliveryFee ?? 2000;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 35000;
  const effectiveDeliveryFee =
    items.length === 0 ||
    deliveryMethod === 'retrait' ||
    subtotal >= freeThreshold
      ? 0
      : baseFee;
  const total = subtotal + effectiveDeliveryFee;

  const whatsappNumber = (settings?.whatsappNumber || '221770000000').replace(
    /\D/g,
    ''
  );

  const buildWhatsappMessage = useMemo(() => {
    const lines = [
      `*NOUVELLE COMMANDE AL MADINA BOUCHERIE*`,
      `Client : ${customerName || 'À préciser'}`,
      `Téléphone : ${customerPhone || 'À préciser'}`,
      `Mode : ${
        deliveryMethod === 'retrait'
          ? 'Retrait en boutique'
          : 'Livraison à domicile'
      }`,
      ...(deliveryMethod === 'livraison'
        ? [`Adresse : ${address}, ${neighborhood}, ${city}`]
        : []),
      `Créneau : ${deliverySlot}`,
      ``,
      `*Articles sélectionnés :*`,
      ...items.map(
        (i) =>
          `- ${i.name} (${formatQuantityLabel(i.quantity, i.unitLabel)}) : ${formatPriceFcfa(i.pricePerUnit * i.quantity)}`
      ),
      ``,
      `Sous-total : ${formatPriceFcfa(subtotal)}`,
      `Livraison : ${
        effectiveDeliveryFee === 0
          ? 'Offerte'
          : formatPriceFcfa(effectiveDeliveryFee)
      }`,
      `*TOTAL : ${formatPriceFcfa(total)}*`,
      ...(notes ? [`Instructions : ${notes}`] : []),
    ];
    return lines.join('\n');
  }, [
    customerName,
    customerPhone,
    deliveryMethod,
    address,
    neighborhood,
    city,
    deliverySlot,
    items,
    subtotal,
    effectiveDeliveryFee,
    total,
    notes,
  ]);

  const submitOrder = async (channel: 'site' | 'whatsapp') => {
    setErrorMsg('');
    if (items.length === 0) {
      setErrorMsg('Votre panier est vide.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Veuillez renseigner votre nom complet et votre numéro de téléphone.');
      return;
    }
    if (
      deliveryMethod === 'livraison' &&
      (!address.trim() || !neighborhood.trim())
    ) {
      setErrorMsg('Veuillez renseigner votre adresse et votre quartier de livraison.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          deliveryMethod,
          address: deliveryMethod === 'retrait' ? 'Retrait en boutique' : address,
          neighborhood: deliveryMethod === 'retrait' ? 'Boutique' : neighborhood,
          city,
          deliverySlot,
          notes,
          channel,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Une erreur est survenue lors de la validation.');
        setSubmitting(false);
        return;
      }

      const order: OrderDTO = data.order;
      setConfirmedOrder(order);

      if (channel === 'whatsapp') {
        const finalMsg = `*COMMANDE #${order.orderNumber} — AL MADINA BOUCHERIE*\n\n${buildWhatsappMessage}`;
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(finalMsg)}`;
        setWhatsappHref(url);
      }

      clearCart();
    } catch {
      setErrorMsg('Impossible de contacter le serveur. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = trackingQuery.trim().toUpperCase();
    if (!num) return;
    setTrackingLoading(true);
    setTrackingError('');
    setTrackedOrder(null);
    try {
      const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(num)}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackingError(data.error || 'Commande introuvable.');
      } else {
        setTrackedOrder(data.order);
      }
    } catch {
      setTrackingError('Erreur lors de la recherche de la commande.');
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#141312]">
      <section className="bg-[#0B0B0C] py-14 text-[#F7F4EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
            PANIER & COMMANDE
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#F7F4EE]">
            Finalisez votre commande
          </h1>
          <p className="mt-2 text-sm text-[#F7F4EE]/70">
            Commandez directement sur le site ou envoyez votre récapitulatif détaillé via WhatsApp.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {confirmedOrder ? (
          <div className="mx-auto max-w-2xl rounded-sm border border-[#141312]/15 bg-[#EFEAE0] p-8 sm:p-10">
            <div className="flex items-center gap-3 text-emerald-800">
              <CheckCircle2 className="h-7 w-7 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Commande enregistrée
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#141312]">
                  Merci {confirmedOrder.customerName}
                </h2>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#141312]/12 py-4 text-sm">
              <div>
                <p className="text-xs text-[#141312]/60">Numéro de suivi</p>
                <p className="mt-1 font-semibold tabular-nums text-[#141312]">
                  {confirmedOrder.orderNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#141312]/60">Statut actuel</p>
                <p className="mt-1 font-semibold text-[#7A5B22]">
                  {ORDER_STATUS_LABELS[confirmedOrder.status]}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#141312]/60">Mode & Créneau</p>
                <p className="mt-1 font-medium text-[#141312]">
                  {confirmedOrder.deliveryMethod === 'retrait'
                    ? 'Retrait en boutique'
                    : 'Livraison'}{' '}
                  · {confirmedOrder.deliverySlot}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#141312]/60">Montant total</p>
                <p className="mt-1 font-semibold tabular-nums text-[#141312]">
                  {formatPriceFcfa(confirmedOrder.total)}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#141312]/70">
                Détail des articles
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {confirmedOrder.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>
                      {item.name} ({formatQuantityLabel(item.quantity, item.unitLabel)})
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatPriceFcfa(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#1F7A4D] px-6 text-sm font-semibold text-white hover:bg-[#18603C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Ouvrir le récapitulatif dans WhatsApp
                </a>
              )}
              <Link
                href="/produits"
                className="inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[#141312] px-6 text-sm font-semibold text-[#DFC07C]"
              >
                Retour à la boutique
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Form Column */}
            <div className="lg:col-span-7">
              <div className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-semibold text-[#141312]">
                  Vos coordonnées & réception
                </h2>

                {errorMsg && (
                  <div className="mt-4 rounded-sm border border-red-800/30 bg-red-50 px-4 py-3 text-sm text-red-900">
                    {errorMsg}
                  </div>
                )}

                <div className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#141312]/80">
                        Nom et prénom *
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ex : Aminata Diallo"
                        className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#141312]/80">
                        Numéro de téléphone *
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Ex : +221 77 123 45 67"
                        className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Delivery Mode */}
                  <div>
                    <span className="block text-xs font-semibold text-[#141312]/80">
                      Mode de réception
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('livraison')}
                        className={`min-h-[44px] rounded-sm border px-4 text-xs font-semibold transition-colors ${
                          deliveryMethod === 'livraison'
                            ? 'border-[#141312] bg-[#141312] text-[#DFC07C]'
                            : 'border-[#141312]/20 bg-[#F7F4EE] text-[#141312]'
                        }`}
                      >
                        Livraison à domicile
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('retrait')}
                        className={`min-h-[44px] rounded-sm border px-4 text-xs font-semibold transition-colors ${
                          deliveryMethod === 'retrait'
                            ? 'border-[#141312] bg-[#141312] text-[#DFC07C]'
                            : 'border-[#141312]/20 bg-[#F7F4EE] text-[#141312]'
                        }`}
                      >
                        Retrait en boutique (Gratuit)
                      </button>
                    </div>
                  </div>

                  {deliveryMethod === 'livraison' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#141312]/80">
                          Adresse de livraison *
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Rue, résidence, numéro d'immeuble ou repère"
                          className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#141312]/80">
                            Quartier *
                          </label>
                          <input
                            type="text"
                            value={neighborhood}
                            onChange={(e) => setNeighborhood(e.target.value)}
                            placeholder="Ex : Almadies, Plateau, Mermoz..."
                            className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#141312]/80">
                            Ville *
                          </label>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#141312]/80">
                      Créneau de livraison ou retrait souhaité
                    </label>
                    <select
                      value={deliverySlot}
                      onChange={(e) => setDeliverySlot(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                    >
                      {DELIVERY_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#141312]/80">
                      Instructions particulières (découpe, épaisseur, emballage...)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex : Tranches fines pour grillade, conditionnement séparé..."
                      className="mt-1.5 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] p-3.5 text-sm text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Cart Summary Column */}
            <div className="lg:col-span-5">
              <div className="rounded-sm border border-[#141312]/12 bg-[#141312] p-6 text-[#F7F4EE] sm:p-8">
                <h2 className="font-serif text-2xl font-semibold text-[#DFC07C]">
                  Récapitulatif du panier
                </h2>

                {items.length === 0 ? (
                  <div className="py-10 text-center">
                    <ShoppingBag className="mx-auto h-9 w-9 text-[#C9A45C]/50" />
                    <p className="mt-3 text-sm text-[#F7F4EE]/70">
                      Aucun produit sélectionné pour le moment.
                    </p>
                    <Link
                      href="/produits"
                      className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-sm bg-[#C9A45C] px-5 text-xs font-semibold text-[#0B0B0C]"
                    >
                      Parcourir la boutique
                    </Link>
                  </div>
                ) : (
                  <>
                    <ul className="mt-6 divide-y divide-white/10">
                      {items.map((item) => {
                        const step = item.isWeighted ? 0.5 : 1;
                        return (
                          <li key={item.productId} className="flex gap-3 py-4">
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-[#0B0B0C]">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="64px"
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-medium text-[#F7F4EE]">
                                  {item.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.productId)}
                                  aria-label={`Supprimer ${item.name}`}
                                  className="text-[#F7F4EE]/45 hover:text-red-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <div className="mt-2 flex items-center justify-between">
                                <div className="flex items-center border border-white/15 bg-[#0B0B0C]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(item.productId, item.quantity - step)
                                    }
                                    className="flex h-7 w-7 items-center justify-center text-white/75"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="px-2 text-xs tabular-nums">
                                    {formatQuantityLabel(item.quantity, item.unitLabel)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(item.productId, item.quantity + step)
                                    }
                                    className="flex h-7 w-7 items-center justify-center text-white/75"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                <span className="text-sm font-semibold tabular-nums text-[#DFC07C]">
                                  {formatPriceFcfa(item.pricePerUnit * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
                      <div className="flex justify-between text-[#F7F4EE]/75">
                        <span>Sous-total</span>
                        <span className="tabular-nums">{formatPriceFcfa(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-[#F7F4EE]/75">
                        <span>Frais de livraison</span>
                        <span className="tabular-nums">
                          {effectiveDeliveryFee === 0
                            ? 'Offerte'
                            : formatPriceFcfa(effectiveDeliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-semibold text-[#DFC07C]">
                        <span>Total à régler</span>
                        <span className="tabular-nums">{formatPriceFcfa(total)}</span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-3">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => submitOrder('site')}
                        className="flex min-h-[48px] items-center justify-center rounded-sm bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC07C] disabled:opacity-60"
                      >
                        {submitting
                          ? 'Validation en cours...'
                          : 'Confirmer ma commande sur le site'}
                      </button>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => submitOrder('whatsapp')}
                        className="flex min-h-[46px] items-center justify-center gap-2 rounded-sm border border-[#C9A45C]/45 bg-transparent px-6 text-sm font-semibold text-[#DFC07C] transition-colors hover:bg-[#C9A45C]/10 disabled:opacity-60"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Valider & envoyer sur WhatsApp
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Order Tracking Widget */}
        <section className="mt-16 border-t border-[#141312]/12 pt-12">
          <div className="mx-auto max-w-2xl rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-[#141312]">
              Suivre une commande
            </h2>
            <p className="mt-1 text-sm text-[#141312]/70">
              Saisissez votre numéro de commande (ex : ALM-482910) pour connaître son avancement.
            </p>
            <form onSubmit={handleTrackOrder} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#141312]/45" />
                <input
                  type="text"
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder="ALM-XXXXXX"
                  className="h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] pr-3 pl-9 text-sm uppercase text-[#141312] focus:border-[#7A5B22] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={trackingLoading}
                className="min-h-[44px] rounded-sm bg-[#141312] px-6 text-xs font-semibold text-[#DFC07C]"
              >
                {trackingLoading ? 'Recherche...' : 'Vérifier'}
              </button>
            </form>

            {trackingError && (
              <p className="mt-3 text-sm text-red-800">{trackingError}</p>
            )}

            {trackedOrder && (
              <div className="mt-5 border-t border-[#141312]/12 pt-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold tabular-nums">
                    Commande {trackedOrder.orderNumber}
                  </span>
                  <span className="font-semibold text-[#7A5B22]">
                    Statut : {ORDER_STATUS_LABELS[trackedOrder.status]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#141312]/65">
                  Créneau : {trackedOrder.deliverySlot} · Total :{' '}
                  {formatPriceFcfa(trackedOrder.total)}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
