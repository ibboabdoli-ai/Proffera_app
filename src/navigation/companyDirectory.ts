import { escapeRegExp } from './managedPortalLinks.ts';
import { parseProfferaPreviewOrigin, profferaPreviewOrigin } from './profferaPreview.ts';

const publicOrigin = 'https://www.proffera.se';
const publicHosts = 'https://(?:www\\.)?proffera\\.se';
const directory = '/(?:foretag/listad|en/companies)(?:/[a-z0-9-]+)?';
// Informational pages linked by the Swedish and English marketplace menus.
const information = '/(?:en(?:/(?:about|for-business|how-it-works|privacy|terms|cookies|services|pricing|industries|features))?|om|for-foretag|hur-det-fungerar|integritetspolicy|villkor|cookies|tjanster|priser|branscher|funktioner)?';
function pagePattern(host: string, routes: string[]) {
  return new RegExp('^' + host + '(?:' + routes.join('|') + ')/?(?:[?#][^\\r\\n]*)?$');
}

export function createDirectoryPreview(value: string | undefined) {
  const origin = parseProfferaPreviewOrigin(value);
  if (!origin) return null;
  const business = '/foretag/(?!claim(?:/|$))[a-z0-9-]+(?:/tjanster/[a-z0-9-]+)?';
  const booking = '/boka/[a-z0-9-]+|/boka/verifiera/[a-f0-9-]{36}';
  return { origin, pattern: pagePattern(escapeRegExp(origin), [directory, information, business, booking]) };
}

const directoryPreview = createDirectoryPreview(profferaPreviewOrigin ?? undefined);
const directoryUrl = (directoryPreview?.origin ?? publicOrigin) + '/foretag/listad';
const host = directoryPreview ? escapeRegExp(directoryPreview.origin) : publicHosts;

export const directoryPagePattern = directoryPreview?.pattern ?? pagePattern(host, [directory, information]);
export const directorySignInPattern = new RegExp('^' + host + '/logga-in/?(?:\\?lang=(?:sv|en))?$');

export function getDirectoryUrl(service?: string) {
  return service ? directoryUrl + '?service=' + encodeURIComponent(service) : directoryUrl;
}
