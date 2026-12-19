import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/session';
import { getInvoicesForCustomer } from '@/lib/store';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const invoices = await getInvoicesForCustomer(session.customerId);
  return NextResponse.json(
    { invoices },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
