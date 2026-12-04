import React from 'react';
import { notFound } from 'next/navigation';
import { desc, eq, ne } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { products } from '../../../src/db/schema.ts';
import { ensureSeeded } from '../../../src/db/seed.ts';
import { mapProductRow } from '../../../src/lib/format.ts';
import { ProductDetailClient } from '../../../src/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;

  const [row] = await db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (!row) {
    notFound();
  }

  const relatedRows = await db
    .select()
    .from(products)
    .where(ne(products.id, row.id))
    .orderBy(desc(products.popularity))
    .limit(3);

  return (
    <ProductDetailClient
      product={mapProductRow(row)}
      relatedProducts={relatedRows.map(mapProductRow)}
    />
  );
}
