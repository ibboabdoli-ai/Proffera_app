import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createCompanyDashboardPreview } from '../src/navigation/companyDashboard.ts';
import { createDirectoryPreview, directoryPagePattern, directorySignInPattern } from '../src/navigation/companyDirectory.ts';
import { companyPageUrl, createCompanyPortal } from '../src/navigation/companyAccount.ts';
import { restrictManagedPortalLinks } from '../src/navigation/managedPortalLinks.ts';
import {
  allowsCustomerBookingNavigation,
  parseCustomerBookingLink,
} from '../src/navigation/customerBookingPortal.ts';

const sampleToken = `synthetic-customer.${'x'.repeat(43)}`;
const portalPath = `/mina-bokningar/${sampleToken}`;
const bookingId = '00000000-0000-0000-0000-000000000001';
const profferaOrigin = 'https://www.proffera.se';
const previewOrigin = 'https://proffera-jhap-synthetic-wzardmn.vercel.app';

test('company account and settings open on the configured website', () => {
  for (const [page, path] of [['dashboard', '/dashboard'], ['settings', '/dashboard/installningar']]) {
    assert.equal(companyPageUrl(page, undefined), profferaOrigin + path);
    assert.equal(companyPageUrl(page, previewOrigin), previewOrigin + path);
    assert.equal(companyPageUrl(page, 'https://example.org'), null);
  }
});

test('embedded company navigation follows login, dashboard, settings and signout on its own host', () => {
  for (const [preview, origin] of [[undefined, profferaOrigin], [previewOrigin, previewOrigin]]) {
    const portal = createCompanyPortal('settings', preview);
    assert.equal(portal.uri, origin + '/dashboard/installningar');
    for (const path of ['/logga-in', '/glomt-losenord?lang=en', '/dashboard?lang=sv',
      '/dashboard/bokningar/abc-123', '/dashboard/installningar/paminnelser', '/logga-in?lang=en']) {
      assert.ok(portal.allowsNavigation(origin + path), path);
    }
    for (const url of [origin + '/admin', origin + '/mina-bokningar/other', origin + '.example.org/logga-in',
      'http://www.proffera.se/dashboard', 'https://example.org/dashboard',
      (preview ? profferaOrigin : previewOrigin) + '/logga-in']) {
      assert.equal(portal.allowsNavigation(url), false);
    }
  }
  assert.equal(createCompanyPortal('dashboard', 'https://example.org'), null);
});

test('Swedish and English marketplace menu and footer destinations stay in the directory view', () => {
  const preview = createDirectoryPreview(previewOrigin);
  for (const path of ['/', '/en', '/#populara-tjanster', '/en#sa-fungerar', '/om', '/en/about',
    '/for-foretag', '/en/for-business', '/cookies', '/en/cookies', '/integritetspolicy',
    '/en/privacy', '/villkor', '/en/terms']) {
    assert.ok(directoryPagePattern.test(profferaOrigin + path), path);
    assert.ok(preview.pattern.test(previewOrigin + path), path);
  }
  for (const path of ['/dashboard', '/logga-in', '/api/auth/get-session', '/boka/test-business']) {
    assert.equal(directoryPagePattern.test(profferaOrigin + path), false);
  }
  assert.ok(directorySignInPattern.test(profferaOrigin + '/logga-in?lang=en'));
  assert.equal(directorySignInPattern.test('https://example.org/logga-in'), false);
  assert.equal(directorySignInPattern.test(profferaOrigin + '/logga-in?next=offsite'), false);
});

test('opens the supplied booking link on the canonical HTTPS origin', () => {
  const portal = parseCustomerBookingLink(` https://proffera.se${portalPath}/?lang=ar `);
  assert.equal(portal?.uri, `${profferaOrigin}${portalPath}?lang=ar`);
});

test('opens the same direct reschedule link that a booking reminder sends', () => {
  const reschedule = `${portalPath}/${bookingId}/boka-om?lang=sv`;
  const portal = parseCustomerBookingLink(`https://proffera.se${reschedule}`);
  assert.equal(portal?.uri, `${profferaOrigin}${reschedule}`);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}?changed=1&lang=sv`, portal), true);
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

test('rejects non-Proffera links and booking actions with unsupported paths or IDs', () => {
  for (const url of [
    `https://example.org${portalPath}`,
    `http://www.proffera.se${portalPath}`,
    `${profferaOrigin}/mina-bokningar/unsigned`,
    `${profferaOrigin}${portalPath}/sample-booking/boka-om`,
    `${profferaOrigin}${portalPath}/${bookingId}/cancel`,
    `${profferaOrigin}${portalPath}?lang=en&next=other`,
  ]) {
    assert.equal(parseCustomerBookingLink(url), null);
  }
});

test('allows booking actions only under the active customer link', () => {
  const portal = parseCustomerBookingLink(`${profferaOrigin}${portalPath}`);
  assert.ok(portal);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}?cancelled=1&lang=sv`, portal), true);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}/${bookingId}/boka-om?date=2027-01-03&lang=en`, portal), true);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath}/another-route`, portal), false);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}${portalPath.replace('synthetic-customer', 'another-customer')}`, portal), false);
  assert.equal(allowsCustomerBookingNavigation(`${profferaOrigin}/dashboard/bokningar`, portal), false);
  assert.equal(allowsCustomerBookingNavigation(`https://example.org${portalPath}`, portal), false);
});

test('the in-page booking link handler keeps the customer in the same portal', () => {
  const portal = parseCustomerBookingLink(`${profferaOrigin}${portalPath}`);
  assert.ok(portal);
  let handleClick;

  class BookingLink {
    constructor(href) {
      this.href = href;
      this.target = '_blank';
    }

    closest() {
      return this;
    }
  }

  runInNewContext(restrictManagedPortalLinks(portal.navigationPattern), {
    window: {},
    Element: BookingLink,
    document: {
      addEventListener(type, listener, capture) {
        assert.equal(type, 'click');
        assert.equal(capture, true);
        handleClick = listener;
      },
    },
  });

  function click(href) {
    const target = new BookingLink(href);
    let prevented = false;
    let stopped = false;
    handleClick({
      target,
      preventDefault: () => { prevented = true; },
      stopImmediatePropagation: () => { stopped = true; },
    });
    return { target: target.target, prevented, stopped };
  }

  assert.deepEqual(click(`${profferaOrigin}${portalPath}/${bookingId}/boka-om`), {
    target: '_self', prevented: false, stopped: false,
  });
  assert.deepEqual(click(`${profferaOrigin}${portalPath.replace('synthetic-customer', 'another-customer')}`), {
    target: '_blank', prevented: true, stopped: true,
  });
});
