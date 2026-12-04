import React from 'react';
import { desc } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import { products } from '../../src/db/schema.ts';
import { ensureSeeded } from '../../src/db/seed.ts';
import { mapProductRow } from '../../src/lib/format.ts';
import { ShopClient } from '../../src/components/ShopClient';

export const dynamic = 'force-dynamic';

export default async function ProduitsPage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string; q?: string }>;
}) {
  await ensureSeeded();
  const params = await searchParams;
  const rows = await db.select().from(products).orderBy(desc(products.popularity));

  return (
    <ShopClient
      initialProducts={rows.map(mapProductRow)}
      initialCategory={params.categorie || 'Toutes'}
      initialQuery={params.q || ''}
    />
  );
}
