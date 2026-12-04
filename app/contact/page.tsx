import React from 'react';
import { eq } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { storeSettings } from '../../src/db/schema.ts';
import { ensureSeeded } from '../../src/db/seed.ts';
import { mapSettingsRow } from '../../src/lib/format.ts';
import { ContactClient } from '../../src/components/ContactClient';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  await ensureSeeded();
  const [row] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.key, 'main'))
    .limit(1);

  const settings = row
    ? mapSettingsRow(row)
    : {
        shopName: 'Al Madina Boucherie',
        tagline: "L'excellence de la viande, le goût de l'exception.",
        phone: '+221 77 000 00 00',
        whatsappNumber: '221770000000',
        email: 'contact@almadinaboucherie.example',
        address: 'Adresse officielle à renseigner',
        city: 'Dakar',
        hours: [{ day: 'Lundi - Samedi', hours: '08:30 – 20:30' }],
        deliveryFee: 2000,
        freeDeliveryThreshold: 35000,
        storyTitle: '',
        storyBody: '',
        storyNote: '',
        instagramUrl: 'https://www.instagram.com/almadina_boucherie/',
        lat: 14.7167,
        lng: -17.4677,
      };

  const mapsApiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    '';

  return <ContactClient settings={settings} mapsApiKey={mapsApiKey} />;
}
