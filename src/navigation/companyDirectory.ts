const directoryUrl = 'https://www.proffera.se/foretag/listad';

export const directoryPagePattern = /^https:\/\/(?:www\.)?proffera\.se\/(?:foretag\/listad|en\/companies)(?:\/[a-z0-9-]+)?\/?(?:[?#][^\r\n]*)?$/;

export function getDirectoryUrl(service?: string) {
  return service ? directoryUrl + '?service=' + encodeURIComponent(service) : directoryUrl;
}
