import { parseProfferaPreviewOrigin } from './profferaPreview.ts';

const companyPages = {
  dashboard: '/dashboard',
  settings: '/dashboard/installningar',
} as const;

export type CompanyPage = keyof typeof companyPages;

export function companyPageUrl(page: CompanyPage, preview: string | undefined) {
  const origin = preview ? parseProfferaPreviewOrigin(preview) : 'https://www.proffera.se';
  return origin ? origin + companyPages[page] : null;
}
