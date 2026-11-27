import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WebView } from 'react-native-webview';
import AppButton from '../components/AppButton';
import type { HomeStackParamList } from '../navigation/AppNavigator';
import { directoryPagePattern, getDirectoryUrl } from '../navigation/companyDirectory';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<HomeStackParamList, 'CompanyDirectory'>;

// Next.js can follow links without a full page load. Fence those clicks too.
const keepDirectoryLinksInApp = [
  '(function () {',
  '  if (window.profferaDirectoryLinksBound) return;',
  '  window.profferaDirectoryLinksBound = true;',
  '  var allowed = ' + directoryPagePattern.toString() + ';',
  '  document.addEventListener("click", function (event) {',
  '    var link = event.target instanceof Element && event.target.closest("a[href]");',
  '    if (!link) return;',
  '    if (allowed.test(link.href)) { link.target = "_self"; return; }',
  '    event.preventDefault();',
  '    event.stopImmediatePropagation();',
  '  }, true);',
  '})();',
  'true;',
].join('\n');

const allowedOrigins = ['*'];

export default function CompanyDirectoryScreen({ route }: Props) {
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
      onOpenWindow={() => undefined}
      injectedJavaScriptBeforeContentLoaded={keepDirectoryLinksInApp}
      injectedJavaScript={keepDirectoryLinksInApp}
      onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
      startInLoadingState
      renderLoading={() => (
        <View style={styles.state}>
          <ActivityIndicator accessibilityLabel="Laddar företagslistan" color={colors.primary} />
        </View>
      )}
      renderError={() => (
        <View style={styles.state}>
          <Text accessibilityRole="alert" style={styles.message}>Företagslistan kunde inte laddas.</Text>
          <AppButton
            label="Försök igen"
            onPress={() => {
              setCanGoBack(false);
              setAttempt((value) => value + 1);
            }}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  webview: { flex: 1, backgroundColor: colors.background },
  state: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: 24,
    gap: 16,
  },
  message: { color: colors.text, textAlign: 'center' },
});
