export function restrictManagedPortalLinks(pattern: RegExp) {
  // Next.js can follow a link without issuing a top-level WebView navigation.
  return `
    (function () {
      if (window.profferaManagedPortalLinksBound) return;
      window.profferaManagedPortalLinksBound = true;
      const allowed = ${pattern.toString()};
      document.addEventListener('click', function (event) {
        const link = event.target instanceof Element && event.target.closest('a[href]');
        if (!link) return;
        if (allowed.exec(link.href)?.[0] === link.href) {
          link.target = '_self';
          return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
    })();
    true;
  `;
}

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
