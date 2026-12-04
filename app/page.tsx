import React from 'react';
import { desc, eq } from 'drizzle-orm';
import { db } from '../src/db/index.ts';
import { products, storeSettings } from '../src/db/schema.ts';
import { ensureSeeded } from '../src/db/seed.ts';
import { mapProductRow, mapSettingsRow } from '../src/lib/format.ts';
import { HomePageClient } from '../src/components/HomePageClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  await ensureSeeded();

  const [featuredRows, settingsRows] = await Promise.all([
    db
      .select()
      .from(products)
      .where(eq(products.featured, true))
      .orderBy(desc(products.popularity)),
    db
      .select()
      .from(storeSettings)
      .where(eq(storeSettings.key, 'main'))
      .limit(1),
  ]);

  const featuredProducts = featuredRows.map(mapProductRow);
  const settings = settingsRows[0]
    ? mapSettingsRow(settingsRows[0])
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
        storyTitle: 'Le goût de l’exigence',
        storyBody: 'Sélection rigoureuse et découpe artisanale sur mesure.',
        storyNote: '',
        instagramUrl: 'https://www.instagram.com/almadina_boucherie/',
        lat: 14.7167,
        lng: -17.4677,
      };

  return <HomePageClient featuredProducts={featuredProducts} settings={settings} />;
}
