import { NextResponse } from 'next/server';
import { getServerSession, verifySameOrigin } from '@/lib/session';
import { createTicketForCustomer, getTicketsForCustomer } from '@/lib/store';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tickets = await getTicketsForCustomer(session.customerId);
  return NextResponse.json(
    { tickets },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}

export async function POST(request) {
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

  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : 'General Inquiry';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!subject || subject.length < 4) {
    return NextResponse.json(
      { error: 'Please enter a subject (at least 4 characters).' },
      { status: 400 }
    );
  }
  if (!message || message.length < 10) {
    return NextResponse.json(
      { error: 'Please describe your request (at least 10 characters).' },
      { status: 400 }
    );
  }

  const ticket = await createTicketForCustomer(session.customerId, { subject, category, message });
  return NextResponse.json(
    { ticket },
    { status: 201, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
