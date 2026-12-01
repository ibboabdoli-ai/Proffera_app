import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useIsFocused, usePreventRemove } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import AppButton from '../components/AppButton';
import Screen from '../components/Screen';
import { createCompanyDashboardPreview } from '../navigation/companyDashboard';
import { restrictManagedPortalLinks } from '../navigation/managedPortalLinks';
import { profferaPreviewOrigin } from '../navigation/profferaPreview';
import { colors } from '../theme/colors';

const dashboard = createCompanyDashboardPreview(profferaPreviewOrigin ?? undefined);
const allOrigins = ['*'];

export default function CompanyDashboardScreen() {
  const isFocused = useIsFocused();

  return isFocused && dashboard ? <CompanyDashboard preview={dashboard} /> : null;
}

type DashboardPreview = NonNullable<typeof dashboard>;

function CompanyDashboard({ preview }: { preview: DashboardPreview }) {
  const webView = useRef<WebView<unknown>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const restrictLinks = restrictManagedPortalLinks(preview.pattern);

  usePreventRemove(canGoBack, () => webView.current?.goBack());

  if (loadFailed) {
    return (
      <Screen title="Företagets bokningar kunde inte öppnas" subtitle="Kontrollera internetanslutningen och försök igen.">
        <AppButton label="Försök igen" onPress={() => setLoadFailed(false)} />
      </Screen>
    );
  }

  return (
    <WebView<unknown>
      ref={webView}
      source={{ uri: preview.uri }}
      incognito
      sharedCookiesEnabled={false}
      thirdPartyCookiesEnabled={false}
      allowFileAccess={false}
      mixedContentMode="never"
      originWhitelist={allOrigins}
      onShouldStartLoadWithRequest={({ url }) => preview.allowsNavigation(url)}
      onOpenWindow={() => undefined}
      injectedJavaScriptBeforeContentLoaded={restrictLinks}
      injectedJavaScript={restrictLinks}
      onNavigationStateChange={({ canGoBack: previousPage }) => setCanGoBack(previousPage)}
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
