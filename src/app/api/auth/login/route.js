import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  checkLoginRateLimit,
  createSessionToken,
  verifyPassword,
  verifySameOrigin,
} from '@/lib/session';
import { findCustomerByEmail } from '@/lib/store';

export async function POST(request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = await checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const rememberMe = Boolean(body?.rememberMe);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
  }

  const customer = await findCustomerByEmail(email);
  if (!customer || !verifyPassword(password, customer.passwordHash)) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  const { token, ttl } = createSessionToken({
    customerId: customer.id,
    email: customer.email,
    rememberMe,
  });

  const { passwordHash: _removed, ...safeUser } = customer;
  const response = NextResponse.json({ user: safeUser }, { status: 200 });

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ttl,
  });

  return response;
}
