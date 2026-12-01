import { escapeRegExp } from './managedPortalLinks.ts';
import { parseProfferaPreviewOrigin } from './profferaPreview.ts';

export function createCompanyDashboardPreview(value: string | undefined) {
  const origin = parseProfferaPreviewOrigin(value);
  if (!origin) return null;

  // The web session and workspace permissions still govern every dashboard request.
  const pages = '/(?:logga-in|dashboard(?:/(?:bokningar(?:/[a-zA-Z0-9_-]+)?|kalender))?)';
  const pattern = new RegExp(`^${escapeRegExp(origin)}${pages}/?(?:\\?[a-zA-Z0-9_%=&-]+)?$`);

  return {
    uri: `${origin}/dashboard/bokningar`,
    pattern,
    allowsNavigation: (uri: string) => pattern.exec(uri)?.[0] === uri,
  };
}
