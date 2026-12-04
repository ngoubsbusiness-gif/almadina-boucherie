import { NextRequest, NextResponse } from 'next/server';
import { desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { orders, products, storeSettings } from '../../../src/db/schema.ts';
import { ensureSeeded } from '../../../src/db/seed.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';
import type { OrderItemDTO, OrderStatus } from '../../../src/lib/types.ts';

function mapOrderRow(row: typeof orders.$inferSelect) {
  let items: OrderItemDTO[] = [];
  try {
    items = JSON.parse(row.itemsJson);
  } catch {
    items = [];
  }
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    deliveryMethod: row.deliveryMethod as 'livraison' | 'retrait',
    address: row.address,
    neighborhood: row.neighborhood,
    city: row.city,
    deliverySlot: row.deliverySlot,
    notes: row.notes || '',
    items,
    subtotal: row.subtotal,
    deliveryFee: row.deliveryFee,
    total: row.total,
    status: row.status as OrderStatus,
    channel: row.channel as 'site' | 'whatsapp',
    isReadByAdmin: row.isReadByAdmin,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get('orderNumber')?.trim();

    if (orderNumber) {
      const rows = await db
        .select()
        .from(orders)
        .where(eq(orders.orderNumber, orderNumber.toUpperCase()))
        .limit(1);

      if (!rows[0]) {
        return NextResponse.json(
          { error: 'Aucune commande trouvée avec ce numéro.' },
          { status: 404 }
        );
      }

      const mapped = mapOrderRow(rows[0]);
      return NextResponse.json({
        order: {
          orderNumber: mapped.orderNumber,
          status: mapped.status,
          deliveryMethod: mapped.deliveryMethod,
          deliverySlot: mapped.deliverySlot,
          subtotal: mapped.subtotal,
          deliveryFee: mapped.deliveryFee,
          total: mapped.total,
          items: mapped.items,
          createdAt: mapped.createdAt,
        },
      });
    }

    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
    }

    const rows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({ orders: rows.map(mapOrderRow) });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Erreur lors du chargement des commandes.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    const customerName = String(body.customerName || '').trim();
    const customerPhone = String(body.customerPhone || '').trim();
    const deliveryMethod =
      body.deliveryMethod === 'retrait' ? 'retrait' : 'livraison';
    const address = String(body.address || '').trim();
    const neighborhood = String(body.neighborhood || '').trim();
    const city = String(body.city || 'Dakar').trim();
    const deliverySlot = String(body.deliverySlot || '').trim();
    const notes = String(body.notes || '').trim();
    const channel = body.channel === 'whatsapp' ? 'whatsapp' : 'site';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !deliverySlot || rawItems.length === 0) {
      return NextResponse.json(
        { error: 'Veuillez renseigner vos coordonnées et au moins un produit.' },
        { status: 400 }
      );
    }

    if (deliveryMethod === 'livraison' && (!address || !neighborhood)) {
      return NextResponse.json(
        { error: 'Veuillez indiquer votre adresse et quartier de livraison.' },
        { status: 400 }
      );
    }

    const productIds = rawItems
      .map((item: { productId?: unknown }) => Number(item.productId))
      .filter((id: number) => Number.isInteger(id) && id > 0);

    if (productIds.length === 0) {
      return NextResponse.json(
        { error: 'Panier invalide.' },
        { status: 400 }
      );
    }

    const createdOrder = await db.transaction(async (tx) => {
      const dbProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, productIds));

      const productLookup: Record<number, typeof products.$inferSelect> = {};
      for (const p of dbProducts) {
        productLookup[p.id] = p;
      }

      const [settings] = await tx
        .select()
        .from(storeSettings)
        .where(eq(storeSettings.key, 'main'))
        .limit(1);

      const resolvedItems: OrderItemDTO[] = [];
      let subtotal = 0;

      for (const raw of rawItems) {
        const productId = Number(raw.productId);
        const quantity = Number(raw.quantity);
        const product = productLookup[productId];
        if (!product || !Number.isFinite(quantity) || quantity <= 0) {
          throw new Error('INVALID_ITEM');
        }

        const requiredUnits = Math.ceil(quantity);
        if (product.stock < requiredUnits) {
          throw new Error(`STOCK_INSUFFICIENT:${product.name}`);
        }

        const lineTotal = Math.round(product.pricePerUnit * quantity);
        subtotal += lineTotal;
        resolvedItems.push({
          productId: product.id,
          name: product.name,
          unitLabel: product.unitLabel,
          pricePerUnit: product.pricePerUnit,
          quantity,
          lineTotal,
        });

        await tx
          .update(products)
          .set({
            stock: sql`GREATEST(0, ${products.stock} - ${requiredUnits})`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, product.id));
      }

      const baseFee = settings?.deliveryFee ?? 2000;
      const freeThreshold = settings?.freeDeliveryThreshold ?? 35000;
      const deliveryFee =
        deliveryMethod === 'retrait' || subtotal >= freeThreshold ? 0 : baseFee;
      const total = subtotal + deliveryFee;

      const randomCode = Math.floor(100000 + Math.random() * 900000);
      const orderNumber = `ALM-${randomCode}`;

      const [inserted] = await tx
        .insert(orders)
        .values({
          orderNumber,
          customerName: customerName.slice(0, 120),
          customerPhone: customerPhone.slice(0, 50),
          deliveryMethod,
          address:
            deliveryMethod === 'retrait'
              ? 'Retrait en boutique Al Madina'
              : address.slice(0, 240),
          neighborhood:
            deliveryMethod === 'retrait' ? 'Boutique' : neighborhood.slice(0, 120),
          city: city.slice(0, 80),
          deliverySlot: deliverySlot.slice(0, 120),
          notes: notes.slice(0, 500),
          itemsJson: JSON.stringify(resolvedItems),
          subtotal,
          deliveryFee,
          total,
          status: 'en_attente',
          channel,
          isReadByAdmin: false,
        })
        .returning();

      return mapOrderRow(inserted);
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.startsWith('STOCK_INSUFFICIENT:')) {
      const productName = message.split(':')[1] || 'ce produit';
      return NextResponse.json(
        { error: `Stock insuffisant pour ${productName}.` },
        { status: 400 }
      );
    }
    if (message === 'INVALID_ITEM') {
      return NextResponse.json(
        { error: 'Un produit de votre panier n’est plus disponible.' },
        { status: 400 }
      );
    }
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Impossible d’enregistrer votre commande.' },
      { status: 500 }
    );
  }
}
