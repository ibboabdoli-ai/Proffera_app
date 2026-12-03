import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WebView } from 'react-native-webview';
import AppButton from '../components/AppButton';
import type { HomeStackParamList } from '../navigation/AppNavigator';
import { directoryPagePattern, directorySignInPattern, getDirectoryUrl } from '../navigation/companyDirectory';
import { useCompanyAccount } from '../navigation/useCompanyAccount';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<HomeStackParamList, 'CompanyDirectory'>;

// Next.js can follow links without a full page load. Fence those clicks too.
const keepDirectoryLinksInApp = [
  '(function () {',
  '  if (window.profferaDirectoryLinksBound) return;',
  '  window.profferaDirectoryLinksBound = true;',
  '  var allowed = ' + directoryPagePattern.toString() + ';',
  '  var login = ' + directorySignInPattern.toString() + ';',
  '  document.addEventListener("click", function (event) {',
  '    var link = event.target instanceof Element && event.target.closest("a[href]");',
  '    if (!link) return;',
  '    if (allowed.test(link.href)) { link.target = "_self"; return; }',
  '    event.preventDefault();',
  '    event.stopImmediatePropagation();',
  '    if (login.test(link.href)) { window.ReactNativeWebView.postMessage("company-account"); return; }',
  '    var english = document.documentElement.lang.toLowerCase().startsWith("en");',
  '    window.alert(english ? "This link is outside the company directory." : "Den här länken ligger utanför företagslistan.");',
  '  }, true);',
  '})();',
  'true;',
].join('\n');

const allowedOrigins = ['*'];

export default function CompanyDirectoryScreen({ route }: Props) {
  const openCompanyPage = useCompanyAccount();
  const view = useRef<WebView<unknown>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const uri = getDirectoryUrl(route.params?.service);

  usePreventRemove(canGoBack, () => view.current?.goBack());

  return (
    <WebView<unknown>
      key={attempt}
      ref={view}
      source={{ uri }}
      style={styles.webview}
      incognito
      sharedCookiesEnabled={false}
      thirdPartyCookiesEnabled={false}
      mixedContentMode="never"
      allowFileAccess={false}
      geolocationEnabled
      // Send every navigation to our check. Unmatched origins otherwise go to the OS.
      originWhitelist={allowedOrigins}
      onShouldStartLoadWithRequest={({ url }) => directoryPagePattern.test(url)}
      onMessage={({ nativeEvent }) => {
        if (nativeEvent.data === 'company-account' && directoryPagePattern.test(nativeEvent.url)) {
          void openCompanyPage('dashboard');
        }
      }}
      onOpenWindow={() => undefined}
      injectedJavaScriptBeforeContentLoaded={keepDirectoryLinksInApp}
      injectedJavaScript={keepDirectoryLinksInApp}
      onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
      onError={() => setCanGoBack(false)}
      startInLoadingState
      renderLoading={() => (
        <View style={styles.state}>
          <ActivityIndicator accessible={false} size="large" color={colors.primary} />
          <Text accessibilityLiveRegion="polite" style={styles.description}>Laddar företagslistan…</Text>
        </View>
      )}
      renderError={() => (
        <View style={styles.state}>
          <View style={styles.errorCard}>
            <Text accessibilityRole="alert" style={styles.errorTitle}>Företagslistan kunde inte laddas</Text>
            <Text style={styles.description}>Kontrollera din internetanslutning och försök igen.</Text>
            <AppButton
              label="Försök igen"
              onPress={() => {
                setCanGoBack(false);
                setAttempt((value) => value + 1);
              }}
            />
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  webview: { flex: 1, backgroundColor: colors.background },
  state: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: 24,
    gap: 16,
  },
  errorCard: {
    width: '100%',
    maxWidth: 360,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  errorTitle: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  description: { color: colors.textMuted, fontSize: 15, lineHeight: 21, textAlign: 'center' },
});
