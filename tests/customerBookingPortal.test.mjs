import assert from 'node:assert/strict';
import test from 'node:test';
import { createCompanyDashboardPreview } from '../src/navigation/companyDashboard.ts';
import { createDirectoryPreview, directoryPagePattern } from '../src/navigation/companyDirectory.ts';
import {
  allowsCustomerBookingNavigation,
  parseCustomerBookingLink,
} from '../src/navigation/customerBookingPortal.ts';

const sampleToken = `synthetic-customer.${'x'.repeat(43)}`;
const portalPath = `/mina-bokningar/${sampleToken}`;
const profferaOrigin = 'https://www.proffera.se';
const previewOrigin = 'https://proffera-jhap-synthetic-wzardmn.vercel.app';

test('opens the supplied booking link on the canonical HTTPS origin', () => {
  const portal = parseCustomerBookingLink(` https://proffera.se${portalPath}/?lang=ar `);
  assert.equal(portal?.uri, `${profferaOrigin}${portalPath}?lang=ar`);
});

test('a preview build accepts customer links only from its configured test origin', () => {
  assert.equal(parseCustomerBookingLink(`${profferaOrigin}${portalPath}`, previewOrigin), null);
  assert.equal(parseCustomerBookingLink(`${previewOrigin}${portalPath}`, 'https://example.org'), null);
  const portal = parseCustomerBookingLink(`${previewOrigin}${portalPath}?lang=sv`, previewOrigin);
  assert.ok(portal);
  assert.equal(allowsCustomerBookingNavigation(`${previewOrigin}${portalPath}?cancelled=1`, portal), true);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}`, portal), false);
});

test('only the booking dashboard, calendar and sign-in are reachable from company preview', () => {
  assert.equal(createCompanyDashboardPreview(profferaOrigin), null);
  assert.equal(createCompanyDashboardPreview(undefined), null);
  const preview = createCompanyDashboardPreview(previewOrigin);
  assert.ok(preview);
  assert.equal(preview.uri, `${previewOrigin}/dashboard/bokningar`);
  assert.equal(preview.allowsNavigation(`${previewOrigin}/logga-in`), true);
  assert.equal(preview.allowsNavigation(`${previewOrigin}/dashboard?lang=sv`), true);
  assert.equal(preview.allowsNavigation(`${previewOrigin}/dashboard/bokningar/booking-demo`), true);
  assert.equal(preview.allowsNavigation(`${previewOrigin}/dashboard/kalender?lang=en`), true);
  assert.equal(preview.allowsNavigation(`${previewOrigin}/dashboard/installningar`), false);
  assert.equal(preview.allowsNavigation(`${profferaOrigin}/dashboard/bokningar`), false);
});

test('only Preview directory navigation follows company booking and verification routes', () => {
  assert.equal(directoryPagePattern.test(`${profferaOrigin}/boka/test-business`), false);
  assert.equal(createDirectoryPreview(profferaOrigin), null);
  const preview = createDirectoryPreview(previewOrigin);
  assert.ok(preview);
  assert.equal(preview.pattern.test(`${previewOrigin}/foretag/listad/test-business`), true);
  assert.equal(preview.pattern.test(`${previewOrigin}/foretag/test-business/tjanster/test-service?lang=en`), true);
  assert.equal(preview.pattern.test(`${previewOrigin}/boka/test-business?service_id=test-service`), true);
  assert.equal(preview.pattern.test(`${previewOrigin}/boka/verifiera/00000000-0000-0000-0000-000000000001?lang=sv`), true);
  assert.equal(preview.pattern.test(`${previewOrigin}/dashboard/bokningar`), false);
  assert.equal(preview.pattern.test(`${previewOrigin}/foretag/claim/test-business`), false);
  assert.equal(preview.pattern.test(`${profferaOrigin}/boka/test-business`), false);
});

test('rejects non-Proffera links and direct entry to booking actions', () => {
  for (const url of [
    `https://example.org${portalPath}`,
    `http://www.proffera.se${portalPath}`,
    `${profferaOrigin}/mina-bokningar/unsigned`,
    `${profferaOrigin}${portalPath}/sample-booking/boka-om`,
    `${profferaOrigin}${portalPath}?lang=en&next=other`,
  ]) {
    assert.equal(parseCustomerBookingLink(url), null);
  }
});

test('allows booking actions only under the active customer link', () => {
  const portal = parseCustomerBookingLink(`${profferaOrigin}${portalPath}`);
  assert.ok(portal);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}?cancelled=1&lang=sv`, portal), true);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}/sample-booking/boka-om?date=2027-01-03&lang=en`, portal), true);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}/another-route`, portal), false);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath.replace('synthetic-customer', 'another-customer')}`, portal), false);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}/dashboard/bokningar`, portal), false);
  assert.equal(allowsCustomerBookingNavigation(`https://example.org${portalPath}`, portal), false);
});
