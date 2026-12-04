import React from 'react';
import { eq } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { storeSettings } from '../../src/db/schema.ts';
import { ensureSeeded } from '../../src/db/seed.ts';
import { mapSettingsRow } from '../../src/lib/format.ts';
import { NotreBoucherieClient } from '../../src/components/NotreBoucherieClient';

export const dynamic = 'force-dynamic';

export default async function NotreBoucheriePage() {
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
        phone: '',
        whatsappNumber: '',
        email: '',
        address: '',
        city: 'Dakar',
        hours: [],
        deliveryFee: 2000,
        freeDeliveryThreshold: 35000,
        storyTitle: 'Le goût de l’exigence et du travail bien fait.',
        storyBody: 'Contenu modifiable depuis l’administration.',
        storyNote: '',
        instagramUrl: 'https://www.instagram.com/almadina_boucherie/',
        lat: 14.7167,
        lng: -17.4677,
      };

  return <NotreBoucherieClient settings={settings} />;
}
