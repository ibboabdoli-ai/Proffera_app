import { parseProfferaPreviewOrigin } from './profferaPreview.ts';
import { escapeRegExp } from './managedPortalLinks.ts';

const companyPages = {
  dashboard: '/dashboard',
  settings: '/dashboard/installningar',
} as const;

export type CompanyPage = keyof typeof companyPages;

export function companyPageUrl(page: CompanyPage, preview: string | undefined) {
  const origin = preview ? parseProfferaPreviewOrigin(preview) : 'https://www.proffera.se';
  return origin ? origin + companyPages[page] : null;
}

export function createCompanyPortal(page: CompanyPage, preview?: string) {
  const uri = companyPageUrl(page, preview);
  if (!uri) return null;
  const origin = new URL(uri).origin;
  const pages = '/(?:dashboard(?:/[a-zA-Z0-9_-]+)*|logga-in|glomt-losenord|aterstall-losenord|skapa-konto|en/create-account)';
  const pattern = new RegExp('^' + escapeRegExp(origin) + pages + '/?(?:[?#][^\\r\\n]*)?$');
  return { uri, pattern, allowsNavigation: (url: string) => pattern.exec(url)?.[0] === url };
}
