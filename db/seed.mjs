import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mysql from 'mysql2/promise';
import {
  DEMO_BOOKINGS,
  DEMO_CUSTOMER,
  DEMO_INVOICES,
  DEMO_TICKETS,
} from '../src/data/demoData.js';

function loadEnvFile() {
  const envFile = process.env.ENV_FILE || '.env.local';
  const envPath = path.resolve(process.cwd(), envFile);
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  loadEnvFile();

  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD ?? '';
  const database = process.env.DB_NAME || 'aurelia_estates';
  const sslEnabled = process.env.DB_SSL === 'true';
  const caBase64 = process.env.DB_SSL_CA_BASE64;
  const ssl = sslEnabled
    ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
        ...(caBase64 ? { ca: Buffer.from(caBase64, 'base64').toString('utf8') } : {}),
      }
    : undefined;

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ssl,
    multipleStatements: true,
  });

  const schemaSql = fs.readFileSync(
    path.resolve(process.cwd(), 'db/schema.sql'),
    'utf8'
  );
  await conn.query(schemaSql);
  await conn.changeUser({ database });

  const demoPasswordHash = hashPassword('DemoPass2026!');

  await conn.execute(
    `INSERT IGNORE INTO customers
      (id, full_name, email, phone, address, member_since, account_tier, avatar_url, password_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      DEMO_CUSTOMER.id,
      DEMO_CUSTOMER.fullName,
      DEMO_CUSTOMER.email,
      DEMO_CUSTOMER.phone,
      DEMO_CUSTOMER.address,
      DEMO_CUSTOMER.memberSince,
      DEMO_CUSTOMER.accountTier,
      DEMO_CUSTOMER.avatarUrl,
      demoPasswordHash,
    ]
  );

  for (const b of DEMO_BOOKINGS) {
    await conn.execute(
      `INSERT IGNORE INTO bookings
        (id, customer_id, property_name, location, image, booking_date, price, status, property_type, bedrooms, bathrooms, area_sq_ft, agent_name, agent_phone, payment_plan, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        b.id,
        DEMO_CUSTOMER.id,
        b.propertyName,
        b.location,
        b.image,
        b.bookingDate,
        b.price,
        b.status,
        b.propertyType,
        b.bedrooms,
        b.bathrooms,
        b.areaSqFt,
        b.agentName,
        b.agentPhone,
        b.paymentPlan,
        b.notes,
      ]
    );
  }

  for (const inv of DEMO_INVOICES) {
    await conn.execute(
      `INSERT IGNORE INTO invoices
        (id, customer_id, invoice_number, booking_id, property_name, invoice_date, due_date, amount, status, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        inv.id,
        DEMO_CUSTOMER.id,
        inv.invoiceNumber,
        inv.bookingId,
        inv.propertyName,
        inv.date,
        inv.dueDate,
        inv.amount,
        inv.status,
        inv.description,
      ]
    );
  }

  for (const t of DEMO_TICKETS) {
    await conn.execute(
      `INSERT IGNORE INTO support_tickets
        (id, customer_id, subject, category, message, created_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [t.id, DEMO_CUSTOMER.id, t.subject, t.category, t.message, t.createdAt, t.status]
    );
  }

  console.log('Migration and seed completed successfully.');
  await conn.end();
}

main().catch((err) => {
  console.error('Migration/seed failed:', err.message);
  process.exit(1);
});
