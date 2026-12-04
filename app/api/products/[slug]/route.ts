import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../../src/db/index.ts';
import { products } from '../../../../src/db/schema.ts';
import { ensureSeeded } from '../../../../src/db/seed.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';
import { mapProductRow, sanitizeImageUrl } from '../../../../src/lib/format.ts';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await ensureSeeded();
    const { slug } = await context.params;
    const numericId = Number(slug);

    const rows =
      Number.isInteger(numericId) && numericId > 0
        ? await db.select().from(products).where(eq(products.id, numericId)).limit(1)
        : await db.select().from(products).where(eq(products.slug, slug)).limit(1);

    if (!rows[0]) {
      return NextResponse.json({ error: 'Produit introuvable.' }, { status: 404 });
    }

    return NextResponse.json({ product: mapProductRow(rows[0]) });
  } catch (error) {
    console.error('Error loading product detail:', error);
    return NextResponse.json(
      { error: 'Erreur lors du chargement du produit.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    const numericId = Number(slug);
    const body = await req.json();

    const updatePayload: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (typeof body.name === 'string' && body.name.trim()) {
      updatePayload.name = body.name.trim().slice(0, 140);
    }
    if (typeof body.category === 'string' && body.category.trim()) {
      updatePayload.category = body.category.trim().slice(0, 80);
    }
    if (typeof body.meatType === 'string' && body.meatType.trim()) {
      updatePayload.meatType = body.meatType.trim().slice(0, 80);
    }
    if (typeof body.description === 'string') {
      updatePayload.description = body.description.trim();
    }
    if (typeof body.preparationInfo === 'string') {
      updatePayload.preparationInfo = body.preparationInfo.trim();
    }
    if (body.pricePerUnit !== undefined && Number(body.pricePerUnit) > 0) {
      updatePayload.pricePerUnit = Math.round(Number(body.pricePerUnit));
    }
    if (typeof body.unitLabel === 'string' && body.unitLabel.trim()) {
      updatePayload.unitLabel = body.unitLabel.trim().slice(0, 40);
    }
    if (body.isWeighted !== undefined) {
      updatePayload.isWeighted = Boolean(body.isWeighted);
    }
    if (body.stock !== undefined) {
      updatePayload.stock = Math.max(0, Math.floor(Number(body.stock)));
    }
    if (body.featured !== undefined) {
      updatePayload.featured = Boolean(body.featured);
    }
    if (body.isDemo !== undefined) {
      updatePayload.isDemo = Boolean(body.isDemo);
    }
    if (Array.isArray(body.images) && body.images.length > 0) {
      updatePayload.imagesJson = JSON.stringify(
        body.images.map((u: unknown) => sanitizeImageUrl(String(u)))
      );
    }

    const whereClause =
      Number.isInteger(numericId) && numericId > 0
        ? eq(products.id, numericId)
        : eq(products.slug, slug);

    const [updated] = await db
      .update(products)
      .set(updatePayload)
      .where(whereClause)
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Produit introuvable.' }, { status: 404 });
    }

    return NextResponse.json({ product: mapProductRow(updated) });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du produit.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    const numericId = Number(slug);

    const whereClause =
      Number.isInteger(numericId) && numericId > 0
        ? eq(products.id, numericId)
        : eq(products.slug, slug);

    const deleted = await db.delete(products).where(whereClause).returning();
    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Produit introuvable.' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du produit.' },
      { status: 500 }
    );
  }
}
