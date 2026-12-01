import { escapeRegExp } from './managedPortalLinks.ts';
import { parseProfferaPreviewOrigin, profferaPreviewOrigin } from './profferaPreview.ts';

const publicOrigin = 'https://www.proffera.se';
const publicDirectoryPages = /^https:\/\/(?:www\.)?proffera\.se\/(?:foretag\/listad|en\/companies)(?:\/[a-z0-9-]+)?\/?(?:[?#][^\r\n]*)?$/;

export function createDirectoryPreview(value: string | undefined) {
  const origin = parseProfferaPreviewOrigin(value);
  if (!origin) return null;

  // Follow links and redirects issued by the website for bookable businesses.
  const directory = '/(?:foretag/listad|en/companies)(?:/[a-z0-9-]+)?';
  const business = '/foretag/(?!claim(?:/|$))[a-z0-9-]+(?:/tjanster/[a-z0-9-]+)?';
  const booking = '/boka/[a-z0-9-]+|/boka/verifiera/[a-f0-9-]{36}';

  return {
    origin,
    pattern: new RegExp(`^${escapeRegExp(origin)}(?:${directory}|${business}|${booking})/?(?:[?#][^\\r\\n]*)?$`),
  };
}

const directoryPreview = createDirectoryPreview(profferaPreviewOrigin ?? undefined);
const directoryUrl = `${directoryPreview?.origin ?? publicOrigin}/foretag/listad`;

export const directoryPagePattern = directoryPreview?.pattern ?? publicDirectoryPages;

export function getDirectoryUrl(service?: string) {
  return service ? directoryUrl + '?service=' + encodeURIComponent(service) : directoryUrl;
}
