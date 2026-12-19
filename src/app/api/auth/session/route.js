import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/session';
import { getCustomerById } from '@/lib/store';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const customer = await getCustomerById(session.customerId);
  if (!customer) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json(
    { user: customer },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
