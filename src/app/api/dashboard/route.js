import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/session';
import {
  getActivitiesForCustomer,
  getBookingsForCustomer,
  getCustomerById,
  getInvoicesForCustomer,
} from '@/lib/store';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const customer = await getCustomerById(session.customerId);
  if (!customer) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }

  const [bookings, invoices, activities] = await Promise.all([
    getBookingsForCustomer(session.customerId),
    getInvoicesForCustomer(session.customerId),
    getActivitiesForCustomer(),
  ]);

  return NextResponse.json(
    {
      customer,
      bookings,
      invoices,
      activities,
    },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
