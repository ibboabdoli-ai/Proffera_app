import { escapeRegExp } from './managedPortalLinks.ts';
import { parseProfferaPreviewOrigin, profferaPreviewMisconfigured, profferaPreviewOrigin } from './profferaPreview.ts';

const productionOrigin = 'https://www.proffera.se';
const productionOriginPattern = 'https://(?:www\\.)?proffera\\.se';
const bookingPathPattern = '/mina-bokningar/[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]{43}';
const bookingIdPattern = '[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}';
const actionPattern = `/${bookingIdPattern}/boka-om`;
const queryPattern = '\\?[a-zA-Z0-9_=&-]+';
const languageQuery = /^\?lang=(?:sv|en|ar)$/;

export type CustomerBookingPortal = {
  uri: string;
  navigationPattern: RegExp;
};

export function parseCustomerBookingLink(input: string, previewOrigin = profferaPreviewOrigin): CustomerBookingPortal | null {
  const validatedPreview = parseProfferaPreviewOrigin(previewOrigin ?? undefined);
  if (profferaPreviewMisconfigured || (previewOrigin && !validatedPreview)) return null;

  const originPattern = validatedPreview ? escapeRegExp(validatedPreview) : productionOriginPattern;
  const entryPattern = new RegExp(`^${originPattern}(${bookingPathPattern})(${actionPattern})?/?(${queryPattern})?$`);
  const match = entryPattern.exec(input.trim());
  if (!match || (match[3] && !languageQuery.test(match[3]))) return null;

  const path = match[1];
  return {
    uri: `${validatedPreview ?? productionOrigin}${path}${match[2] ?? ''}${match[3] ?? ''}`,
    navigationPattern: new RegExp(`^${originPattern}${escapeRegExp(path)}(?:${actionPattern})?/?(?:${queryPattern})?$`),
  };
}

export function allowsCustomerBookingNavigation(uri: string, portal: CustomerBookingPortal) {
  return portal.navigationPattern.exec(uri)?.[0] === uri;
}
