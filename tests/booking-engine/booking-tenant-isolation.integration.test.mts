import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { applyCanonicalProfferaMigrations } from './helpers/postgres-canonical-schema';

const fixture = vi.hoisted(() => ({
  client: null as Client | null,
  workspaceId: null as string | null,
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db/database-url', () => ({
  resolveDatabaseUrl: () => 'postgresql://disposable-bookings.invalid',
}));
vi.mock('@/lib/auth-secret', () => ({
  resolveCustomerPortalSecret: () => 'synthetic-mobile-booking-fixture-secret',
}));
vi.mock('@neondatabase/serverless', () => ({
  neon: () => (parts: TemplateStringsArray, ...values: unknown[]) => {
    const text = parts.reduce((query, part, index) => index ? `${query}$${index}${part}` : part, '');
    if (!fixture.client) throw new Error('Disposable booking database is unavailable');
    return fixture.client.query(text, values).then((result) => result.rows);
  },
}));
vi.mock('@/lib/workspace-access', () => ({
  getUserWorkspaceAccess: async () => fixture.workspaceId
    ? { ok: true, workspaceId: fixture.workspaceId, workspaceSlug: 'fixture-company', role: 'owner' }
    : { ok: false, reason: 'no_session' },
  canManageWorkspaceSettings: () => true,
}));
vi.mock('@/lib/verified-review-email-delivery', () => ({
  deliverVerifiedReviewInvitation: vi.fn(),
}));
vi.mock('@/features/email/booking-change-email', () => ({
  sendBookingChangeEmails: vi.fn(),
}));

import { createCustomerCalendarToken, getCustomerCalendar, getCustomerCalendarBooking } from '@/lib/customer-calendar';
import { getDashboardBookingsInStockholm } from '@/lib/dashboard-bookings-db';
import { updateDashboardBookingStatus } from '@/lib/dashboard-booking-status';

beforeAll(async () => {
  const expected = 'postgresql://postgres:postgres@127.0.0.1:55432/proffera_mobile_qa';
  if (process.env.PROFFERA_MOBILE_FIXTURE_DATABASE_URL !== expected) {
    throw new Error('This test requires its dedicated loopback PostgreSQL service');
  }
  fixture.client = new Client({ connectionString: expected });
  await fixture.client.connect();
  await applyCanonicalProfferaMigrations(fixture.client);
}, 180_000);

afterAll(async () => {
  await fixture.client?.end();
});

it('shows a confirmation only to its company and customer across two workspaces', async () => {
  const database = fixture.client;
  if (!database) throw new Error('Disposable booking database is unavailable');

  const companyA = randomUUID();
  const companyB = randomUUID();
  const first = { booking: randomUUID(), customer: randomUUID(), company: companyA };
  const sameCompany = { booking: randomUUID(), customer: randomUUID(), company: companyA };
  const otherCompany = { booking: randomUUID(), customer: randomUUID(), company: companyB };

  for (const [index, id] of [companyA, companyB].entries()) {
    await database.query(
      'insert into workspaces(id, slug, name, status) values($1::uuid, $2, $3, $4)',
      [id, `mobile-fixture-company-${index}`, `Synthetic company ${index}`, 'active'],
    );
  }

  for (const [index, item] of [first, sameCompany, otherCompany].entries()) {
    const start = new Date(Date.now() + (index + 8) * 86_400_000);
    const end = new Date(start.getTime() + 3_600_000);
    await database.query(
      'insert into customers(id, workspace_id, name, email, status, source) values($1, $2, $3, $4, $5, $6)',
      [item.customer, item.company, `Synthetic customer ${index}`, `customer-${index}@example.invalid`, 'active', 'dashboard_manual'],
    );
    await database.query(
      'insert into bookings(id, workspace_id, customer_id, title, service, status, source, starts_at, ends_at) values($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [item.booking, item.company, item.customer, 'Synthetic appointment', 'Synthetic service', 'requested', 'dashboard_manual', start, end],
    );
  }

  const customerLink = createCustomerCalendarToken({ workspaceId: companyA, customerId: first.customer });
  const secondLink = createCustomerCalendarToken({ workspaceId: companyB, customerId: otherCompany.customer });
  expect((await getCustomerCalendar(customerLink))?.upcoming.map(({ id, status }) => ({ id, status })))
    .toEqual([{ id: first.booking, status: 'requested' }]);
  expect(await getCustomerCalendarBooking(customerLink, sameCompany.booking)).toBeNull();
  expect(await getCustomerCalendarBooking(customerLink, otherCompany.booking)).toBeNull();
  await expect(getDashboardBookingsInStockholm()).rejects.toThrow('workspace membership');
  await expect(updateDashboardBookingStatus(first.booking, 'confirmed')).rejects.toThrow('workspace membership');

  fixture.workspaceId = companyB;
  expect((await getDashboardBookingsInStockholm()).map(({ id }) => id)).toEqual([otherCompany.booking]);
  await expect(updateDashboardBookingStatus(first.booking, 'confirmed')).rejects.toThrow('did not match a booking');

  fixture.workspaceId = companyA;
  expect((await getDashboardBookingsInStockholm()).map(({ id }) => id)).toEqual([first.booking, sameCompany.booking]);
  expect((await updateDashboardBookingStatus(first.booking, 'confirmed')).changed).toBe(true);
  expect((await getCustomerCalendar(customerLink))?.upcoming.map(({ id, status }) => ({ id, status })))
    .toEqual([{ id: first.booking, status: 'confirmed' }]);
  expect((await getCustomerCalendar(secondLink))?.upcoming.map(({ id, status }) => ({ id, status })))
    .toEqual([{ id: otherCompany.booking, status: 'requested' }]);
});
