import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useIsFocused, useNavigation, usePreventRemove, type RouteProp } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import AppButton from '../components/AppButton';
import Screen from '../components/Screen';
import { createCompanyDashboardPreview } from '../navigation/companyDashboard';
import { createCompanyPortal } from '../navigation/companyAccount';
import type { AccountStackParamList } from '../navigation/AppNavigator';
import { restrictManagedPortalLinks } from '../navigation/managedPortalLinks';
import { profferaPreviewMisconfigured, profferaPreviewOrigin } from '../navigation/profferaPreview';
import { colors } from '../theme/colors';

const allOrigins = ['*'];

type Props = { route: RouteProp<AccountStackParamList, 'CompanyDashboard'> };
export default function CompanyDashboardScreen({ route }: Props) {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const page = route.params?.page;
  const origin = profferaPreviewOrigin ?? undefined;
  const portal = page ? createCompanyPortal(page, origin) : createCompanyDashboardPreview(origin);
  if (!portal || profferaPreviewMisconfigured) {
    return (
      <Screen title="Företagskontot kan inte öppnas" subtitle="Kontrollera appens testmiljö.">
        <AppButton label="Tillbaka" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }
  return isFocused ? <CompanyDashboard key={portal.uri} portal={portal} scopedPreview={!page} settings={page === 'settings'} /> : null;
}

function CompanyDashboard({ portal, scopedPreview, settings }: {
  portal: NonNullable<ReturnType<typeof createCompanyPortal>>;
  scopedPreview: boolean;
  settings: boolean;
}) {
  const webView = useRef<WebView<unknown>>(null);
  const [uri, setUri] = useState(portal.uri);
  const [attempt, setAttempt] = useState(0);
  const resumeSettings = useRef(false);
  const settingsResumed = useRef(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const restrictLinks = restrictManagedPortalLinks(portal.pattern);

  usePreventRemove(scopedPreview && canGoBack, () => webView.current?.goBack());

  if (loadFailed) {
    return (
      <Screen title="Företagskontot kunde inte öppnas" subtitle="Kontrollera internetanslutningen och försök igen.">
        <AppButton label="Försök igen" onPress={() => setLoadFailed(false)} />
      </Screen>
    );
  }

  return (
    <WebView<unknown>
      ref={webView}
      key={attempt}
      source={{ uri }}
      incognito={scopedPreview}
      cacheEnabled={false}
      sharedCookiesEnabled={false}
      thirdPartyCookiesEnabled={false}
      allowFileAccess={false}
      mixedContentMode="never"
      originWhitelist={allOrigins}
      onShouldStartLoadWithRequest={({ url }) => portal.allowsNavigation(url)}
      onOpenWindow={() => undefined}
      injectedJavaScriptBeforeContentLoaded={restrictLinks}
      injectedJavaScript={restrictLinks}
      onNavigationStateChange={({ canGoBack: previousPage, url, loading }) => {
        setCanGoBack(previousPage);
        if (!settings || settingsResumed.current || !portal.allowsNavigation(url)) return;
        const { pathname, searchParams } = new URL(url);
        if (pathname === '/logga-in') resumeSettings.current = true;
        if (!loading && resumeSettings.current && pathname === '/dashboard') {
          // The website lands on the overview after sign-in, even when settings was requested.
          settingsResumed.current = true;
          setUri(portal.uri + (searchParams.get('lang') === 'en' ? '?lang=en' : ''));
          setAttempt(value => value + 1);
        }
      }}
      onError={() => {
        setCanGoBack(false);
        setLoadFailed(true);
      }}
      startInLoadingState
      renderLoading={() => (
        <View style={styles.loading}>
          <ActivityIndicator accessibilityLabel="Laddar företagets bokningar" color={colors.primary} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
