import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ isAdmin: false }, { status: 401 });
  }
  return NextResponse.json({
    isAdmin: true,
    user: admin,
  });
}
