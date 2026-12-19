import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/session';
import { getBookingsForCustomer } from '@/lib/store';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bookings = await getBookingsForCustomer(session.customerId);
  return NextResponse.json(
    { bookings },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
