import { NextRequest, NextResponse } from 'next/server';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { products } from '../../../src/db/schema.ts';
import { ensureSeeded } from '../../../src/db/seed.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';
import {
  mapProductRow,
  sanitizeImageUrl,
  slugify,
} from '../../../src/lib/format.ts';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';
    const meatType = searchParams.get('meatType') || '';
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const sort = searchParams.get('sort') || 'popularity';
    const featuredOnly = searchParams.get('featured') === 'true';

    let orderByClause = desc(products.popularity);
    if (sort === 'price_asc') orderByClause = asc(products.pricePerUnit);
    if (sort === 'price_desc') orderByClause = desc(products.pricePerUnit);
    if (sort === 'newest') orderByClause = desc(products.createdAt);

    const rows = await db.select().from(products).orderBy(orderByClause);

    const filtered = rows
      .map(mapProductRow)
      .filter((item) => {
        if (featuredOnly && !item.featured) return false;
        if (category && category !== 'Toutes' && item.category !== category) {
          return false;
        }
        if (meatType && meatType !== 'Tous' && item.meatType !== meatType) {
          return false;
        }
        if (q) {
          const hay = `${item.name} ${item.category} ${item.meatType} ${item.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    return NextResponse.json({ products: filtered });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Impossible de charger le catalogue.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const category = String(body.category || '').trim();
    const meatType = String(body.meatType || category).trim();
    const description = String(body.description || '').trim();
    const preparationInfo = String(body.preparationInfo || '').trim();
    const pricePerUnit = Number(body.pricePerUnit);
    const unitLabel = String(body.unitLabel || 'kg').trim();
    const isWeighted = Boolean(body.isWeighted);
    const stock = Math.max(0, Math.floor(Number(body.stock ?? 20)));
    const featured = Boolean(body.featured);
    const isDemo = body.isDemo !== undefined ? Boolean(body.isDemo) : false;

    if (!name || !category || !Number.isFinite(pricePerUnit) || pricePerUnit <= 0) {
      return NextResponse.json(
        { error: 'Veuillez renseigner un nom, une catégorie et un prix valide.' },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name) || `produit-${Date.now()}`;
    const existing = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, baseSlug))
      .limit(1);
    const slug = existing.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const rawImages: string[] = Array.isArray(body.images)
      ? body.images.map((u: unknown) => sanitizeImageUrl(String(u)))
      : [sanitizeImageUrl(String(body.image || ''))];

    const [created] = await db
      .insert(products)
      .values({
        slug,
        name: name.slice(0, 140),
        category: category.slice(0, 80),
        meatType: meatType.slice(0, 80),
        description: description || 'Découpe bouchère préparée sur commande.',
        preparationInfo:
          preparationInfo || 'Conserver au frais entre 0°C et 4°C avant cuisson.',
        pricePerUnit: Math.round(pricePerUnit),
        unitLabel: unitLabel.slice(0, 40),
        isWeighted,
        minWeightKg: isWeighted ? String(body.minWeightKg || '0.5') : '1',
        stepWeightKg: isWeighted ? String(body.stepWeightKg || '0.5') : '1',
        stock,
        featured,
        popularity: Number(body.popularity) || 85,
        imagesJson: JSON.stringify(rawImages),
        isDemo,
      })
      .returning();

    return NextResponse.json({ product: mapProductRow(created) }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du produit.' },
      { status: 500 }
    );
  }
}
