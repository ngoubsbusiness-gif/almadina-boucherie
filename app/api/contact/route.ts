import { NextRequest, NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { contactMessages } from '../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 401 });
  }

  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));

    return NextResponse.json({
      messages: rows.map((m) => ({
        ...m,
        email: m.email || '',
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Error loading contact messages:', error);
    return NextResponse.json(
      { error: 'Erreur lors du chargement des messages.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || 'Demande d’information').trim();
    const message = String(body.message || '').trim();

    if (!name || !phone || !message) {
      return NextResponse.json(
        { error: 'Veuillez renseigner votre nom, téléphone et message.' },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name: name.slice(0, 120),
        phone: phone.slice(0, 50),
        email: email.slice(0, 120),
        subject: subject.slice(0, 150),
        message: message.slice(0, 2000),
      })
      .returning();

    return NextResponse.json(
      {
        message: {
          ...created,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error saving contact message:', error);
    return NextResponse.json(
      { error: 'Impossible d’envoyer votre message.' },
      { status: 500 }
    );
  }
}
