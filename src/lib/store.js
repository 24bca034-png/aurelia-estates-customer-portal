import { DEMO_ACTIVITIES } from '@/data/demoData';
import { query } from './db';

function mapCustomerRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    memberSince:
      row.member_since instanceof Date
        ? row.member_since.toISOString().split('T')[0]
        : String(row.member_since),
    accountTier: row.account_tier,
    avatarUrl: row.avatar_url,
  };
}

export async function findCustomerByEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
  const rows = await query('SELECT * FROM customers WHERE LOWER(email) = ? LIMIT 1', [
    normalized,
  ]);
  const row = rows[0];
  if (!row) return null;
  return {
    ...mapCustomerRow(row),
    passwordHash: row.password_hash,
  };
}

export async function getCustomerById(id) {
  const rows = await query(
    'SELECT id, full_name, email, phone, address, member_since, account_tier, avatar_url FROM customers WHERE id = ? LIMIT 1',
    [id]
  );
  return mapCustomerRow(rows[0]);
}

export async function updateCustomerById(id, updates) {
  await query(
    `UPDATE customers
     SET full_name = ?, email = ?, phone = ?, address = ?
     WHERE id = ?`,
    [updates.fullName, updates.email, updates.phone, updates.address, id]
  );
  return getCustomerById(id);
}

export async function getBookingsForCustomer(customerId) {
  const rows = await query(
    'SELECT * FROM bookings WHERE customer_id = ? ORDER BY booking_date DESC',
    [customerId]
  );
  return rows.map((row) => ({
    id: row.id,
    propertyName: row.property_name,
    location: row.location,
    image: row.image,
    bookingDate:
      row.booking_date instanceof Date
        ? row.booking_date.toISOString().split('T')[0]
        : String(row.booking_date),
    price: Number(row.price),
    status: row.status,
    propertyType: row.property_type,
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    areaSqFt: Number(row.area_sq_ft),
    agentName: row.agent_name,
    agentPhone: row.agent_phone,
    paymentPlan: row.payment_plan,
    notes: row.notes,
  }));
}

export async function getInvoicesForCustomer(customerId) {
  const rows = await query(
    'SELECT * FROM invoices WHERE customer_id = ? ORDER BY invoice_date DESC',
    [customerId]
  );
  return rows.map((row) => ({
    id: row.id,
    invoiceNumber: row.invoice_number,
    bookingId: row.booking_id,
    propertyName: row.property_name,
    date:
      row.invoice_date instanceof Date
        ? row.invoice_date.toISOString().split('T')[0]
        : String(row.invoice_date),
    dueDate:
      row.due_date instanceof Date
        ? row.due_date.toISOString().split('T')[0]
        : String(row.due_date),
    amount: Number(row.amount),
    status: row.status,
    description: row.description,
  }));
}

export async function getActivitiesForCustomer() {
  return [...DEMO_ACTIVITIES];
}

export async function getTicketsForCustomer(customerId) {
  const rows = await query(
    'SELECT * FROM support_tickets WHERE customer_id = ? ORDER BY created_at DESC, id DESC',
    [customerId]
  );
  return rows.map((row) => ({
    id: row.id,
    subject: row.subject,
    category: row.category,
    message: row.message,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString().split('T')[0]
        : String(row.created_at),
    status: row.status,
  }));
}

export async function createTicketForCustomer(customerId, { subject, category, message }) {
  const id = `TKT-${Math.floor(4022 + Math.random() * 900)}`;
  const createdAt = new Date().toISOString().split('T')[0];
  await query(
    `INSERT INTO support_tickets (id, customer_id, subject, category, message, created_at, status)
     VALUES (?, ?, ?, ?, ?, ?, 'Open')`,
    [id, customerId, subject, category, message, createdAt]
  );
  return {
    id,
    subject,
    category,
    message,
    createdAt,
    status: 'Open',
  };
}
