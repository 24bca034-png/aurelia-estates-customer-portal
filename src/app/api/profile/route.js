import { NextResponse } from 'next/server';
import { getServerSession, verifySameOrigin } from '@/lib/session';
import { getCustomerById, updateCustomerById } from '@/lib/store';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const customer = await getCustomerById(session.customerId);
  if (!customer) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }

  return NextResponse.json(
    { user: customer },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}

export async function PATCH(request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const isDemoAccount = session.customerId === 'CUST-10482';
  const DEMO_EMAIL = 'alex.vance@example.com';

  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  let email = typeof body?.email === 'string' ? body.email.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const address = typeof body?.address === 'string' ? body.address.trim() : '';

  if (isDemoAccount) {
    if (body?.email !== undefined) {
      if (typeof body.email !== 'string' || body.email.trim().toLowerCase() !== DEMO_EMAIL) {
        return NextResponse.json(
          { error: 'Demo account email cannot be changed.' },
          { status: 403, headers: { 'Cache-Control': 'private, no-store' } }
        );
      }
    }
    email = DEMO_EMAIL;
  }

  if (!fullName || fullName.length < 2) {
    return NextResponse.json(
      { error: 'Please enter a valid full name (at least 2 characters).' },
      { status: 400 }
    );
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    return NextResponse.json(
      { error: 'Please enter a valid phone number (at least 7 digits).' },
      { status: 400 }
    );
  }

  const updated = await updateCustomerById(session.customerId, {
    fullName,
    email,
    phone,
    address,
  });

  if (!updated) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }

  return NextResponse.json(
    { user: updated },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
