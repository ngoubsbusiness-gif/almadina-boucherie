import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { storeSettings } from '../../../src/db/schema.ts';
import { ensureSeeded } from '../../../src/db/seed.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';
import { mapSettingsRow } from '../../../src/lib/format.ts';

export async function GET() {
  try {
    await ensureSeeded();
    const [row] = await db
      .select()
      .from(storeSettings)
      .where(eq(storeSettings.key, 'main'))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: 'Paramètres introuvables.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ settings: mapSettingsRow(row) });
  } catch (error) {
    console.error('Error reading settings:', error);
    return NextResponse.json(
      { error: 'Impossible de charger les informations boutique.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
  }

  try {
    await ensureSeeded();
    const body = await req.json();

    const updatePayload: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    const textFields = [
      'shopName',
      'tagline',
      'phone',
      'whatsappNumber',
      'email',
      'address',
      'city',
      'storyTitle',
      'storyBody',
      'storyNote',
      'instagramUrl',
    ] as const;

    for (const field of textFields) {
      if (typeof body[field] === 'string') {
        updatePayload[field] = body[field].trim();
      }
    }

    if (body.deliveryFee !== undefined && Number(body.deliveryFee) >= 0) {
      updatePayload.deliveryFee = Math.round(Number(body.deliveryFee));
    }
    if (
      body.freeDeliveryThreshold !== undefined &&
      Number(body.freeDeliveryThreshold) >= 0
    ) {
      updatePayload.freeDeliveryThreshold = Math.round(
        Number(body.freeDeliveryThreshold)
      );
    }
    if (Array.isArray(body.hours)) {
      updatePayload.hoursJson = JSON.stringify(body.hours);
    }
    if (body.lat !== undefined && Number.isFinite(Number(body.lat))) {
      updatePayload.lat = String(Number(body.lat));
    }
    if (body.lng !== undefined && Number.isFinite(Number(body.lng))) {
      updatePayload.lng = String(Number(body.lng));
    }

    const [updated] = await db
      .update(storeSettings)
      .set(updatePayload)
      .where(eq(storeSettings.key, 'main'))
      .returning();

    return NextResponse.json({ settings: mapSettingsRow(updated) });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour des paramètres.' },
      { status: 500 }
    );
  }
}
