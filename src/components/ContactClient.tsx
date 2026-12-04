'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import type { StoreSettingsDTO } from '../lib/types';
import { ContactMap } from './ContactMap';

interface ContactClientProps {
  settings: StoreSettingsDTO;
  mapsApiKey: string;
}

export function ContactClient({ settings, mapsApiKey }: ContactClientProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Demande de renseignements');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setErrorMsg('Veuillez renseigner votre nom, téléphone et message.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Une erreur est survenue.');
      } else {
        setSent(true);
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setErrorMsg('Impossible d’envoyer le message pour le moment.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#141312]">
      <section className="bg-[#0B0B0C] py-14 text-[#F7F4EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
            CONTACT & ACCÈS
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#F7F4EE]">
            Rencontrez la maison Al Madina
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#F7F4EE]/70">
            Commandes spéciales, événements ou questions sur nos pièces : notre équipe vous répond.
            Les coordonnées ci-dessous sont modifiables depuis l&apos;administration.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Coordinates & Hours */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-7">
              <h2 className="font-serif text-2xl font-semibold text-[#141312]">
                Coordonnées de la boutique
              </h2>

              <ul className="mt-6 space-y-5 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5B22]" />
                  <div>
                    <p className="font-semibold">Adresse</p>
                    <p className="mt-0.5 text-[#141312]/75">
                      {settings.address} · {settings.city}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5B22]" />
                  <div>
                    <p className="font-semibold">Téléphone</p>
                    <p className="mt-0.5 text-[#141312]/75">{settings.phone}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5B22]" />
                  <div>
                    <p className="font-semibold">Email</p>
                    <p className="mt-0.5 text-[#141312]/75">{settings.email}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5B22]" />
                  <div>
                    <p className="font-semibold">Horaires d&apos;ouverture</p>
                    <div className="mt-1 space-y-1 text-[#141312]/75">
                      {settings.hours.map((h, i) => (
                        <p key={i}>
                          {h.day} : <span className="font-medium">{h.hours}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                </li>
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#141312] px-5 text-xs font-semibold text-[#DFC07C] hover:bg-[#2D221B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Discuter sur WhatsApp
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#141312]/25 px-5 text-xs font-semibold text-[#141312] hover:bg-[#141312]/5"
                >
                  <Instagram className="h-4 w-4" />
                  @almadina_boucherie
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-7 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#141312]">
                Envoyer un message
              </h2>

              {sent ? (
                <div className="mt-6 rounded-sm border border-emerald-800/25 bg-emerald-50 p-6 text-emerald-900">
                  <div className="flex items-center gap-2.5 font-semibold">
                    <CheckCircle2 className="h-5 w-5" />
                    Message transmis avec succès
                  </div>
                  <p className="mt-2 text-sm">
                    Merci pour votre message. L&apos;équipe Al Madina Boucherie vous répondra très
                    rapidement.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-4 text-xs font-semibold underline"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {errorMsg && (
                    <p className="rounded-sm border border-red-800/30 bg-red-50 px-4 py-2.5 text-sm text-red-900">
                      {errorMsg}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#141312]/80">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm focus:border-[#7A5B22] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#141312]/80">
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm focus:border-[#7A5B22] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#141312]/80">
                        Email (optionnel)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm focus:border-[#7A5B22] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#141312]/80">
                        Objet
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3.5 text-sm focus:border-[#7A5B22] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#141312]/80">
                      Votre message *
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Précisez votre demande (commande événementielle, disponibilité d'une pièce, livraison...)"
                      className="mt-1.5 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] p-3.5 text-sm focus:border-[#7A5B22] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[#141312] px-7 text-sm font-semibold text-[#DFC07C] hover:bg-[#2D221B] disabled:opacity-60"
                  >
                    {sending ? 'Envoi en cours...' : 'Envoyer le message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Google Map Section */}
        <section className="mt-12">
          <h2 className="mb-4 font-serif text-2xl font-semibold text-[#141312]">
            Localisation sur la carte
          </h2>
          <ContactMap
            apiKey={mapsApiKey}
            lat={settings.lat}
            lng={settings.lng}
            shopName={settings.shopName}
            address={`${settings.address}, ${settings.city}`}
          />
        </section>
      </div>
    </div>
  );
}
