import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { adminAuth } from './firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

const INITIAL_ADMIN_EMAILS = [
  'ngoubsbusiness@gmail.com',
  ...(process.env.ADMIN_EMAIL ? [process.env.ADMIN_EMAIL.toLowerCase()] : []),
];

export interface AuthenticatedAdmin {
  uid: string;
  email: string;
  role: string;
}

export async function verifyAdminRequest(
  req: NextRequest
): Promise<AuthenticatedAdmin | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const uid = decoded.uid;

    const existingAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    const shouldBeAdmin =
      INITIAL_ADMIN_EMAILS.includes(email) || existingAdmins.length === 0;

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    let role = existingUser[0]?.role ?? (shouldBeAdmin ? 'admin' : 'customer');
    if (shouldBeAdmin && role !== 'admin') {
      role = 'admin';
    }

    const [saved] = await db
      .insert(users)
      .values({
        uid,
        email: decoded.email || '',
        displayName: decoded.name || '',
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: decoded.email || '',
          displayName: decoded.name || '',
          role,
        },
      })
      .returning();

    if (saved.role !== 'admin') {
      return null;
    }

    return {
      uid: saved.uid,
      email: saved.email,
      role: saved.role,
    };
  } catch (err) {
    console.error('Admin auth verification failed:', err);
    return null;
  }
}
