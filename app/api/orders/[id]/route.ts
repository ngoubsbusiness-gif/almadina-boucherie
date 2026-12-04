import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../../src/db/index.ts';
import { orders } from '../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';
import { ORDER_STATUSES, type OrderStatus } from '../../../../src/lib/types.ts';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const orderId = Number(id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
    }

    const body = await req.json();
    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof body.status === 'string') {
      if (!ORDER_STATUSES.includes(body.status as OrderStatus)) {
        return NextResponse.json({ error: 'Statut invalide.' }, { status: 400 });
      }
      updates.status = body.status;
    }

    if (body.isReadByAdmin !== undefined) {
      updates.isReadByAdmin = Boolean(body.isReadByAdmin);
    }

    const [updated] = await db
      .update(orders)
      .set(updates)
      .where(eq(orders.id, orderId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Commande introuvable.' }, { status: 404 });
    }

    return NextResponse.json({
      order: {
        ...updated,
        items: JSON.parse(updated.itemsJson),
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la commande.' },
      { status: 500 }
    );
  }
}
