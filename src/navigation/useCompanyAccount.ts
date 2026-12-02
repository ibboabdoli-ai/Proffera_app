import { useRef } from 'react';
import { Alert } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { companyPageUrl, type CompanyPage } from './companyAccount';
import { profferaPreviewMisconfigured, profferaPreviewOrigin } from './profferaPreview';

export function useCompanyAccount() {
  const opening = useRef(false);

  return async function openCompanyPage(page: CompanyPage) {
    const url = companyPageUrl(page, profferaPreviewOrigin ?? undefined);
    if (profferaPreviewMisconfigured || !url) {
      Alert.alert('Testmiljön är felkonfigurerad');
      return;
    }
    if (opening.current) return;
    opening.current = true;
    try {
      // The website owns the entire session, including sign-in and sign-out.
      await openBrowserAsync(url, { dismissButtonStyle: 'close', showTitle: true });
    } catch {
      Alert.alert('Företagskontot kunde inte öppnas', 'Försök igen.');
    } finally {
      opening.current = false;
    }
  };
}
