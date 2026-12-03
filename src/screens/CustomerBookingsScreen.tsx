import React, { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { useIsFocused, usePreventRemove } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import AppButton from '../components/AppButton';
import Screen from '../components/Screen';
import {
  allowsCustomerBookingNavigation,
  parseCustomerBookingLink,
  type CustomerBookingPortal,
} from '../navigation/customerBookingPortal';
import { restrictManagedPortalLinks } from '../navigation/managedPortalLinks';
import { colors } from '../theme/colors';

const allOrigins = ['*'];

export default function CustomerBookingsScreen() {
  const isFocused = useIsFocused();

  // Do not keep the customer's link or private page mounted on a different tab.
  return isFocused ? <CustomerBookings /> : null;
}

function CustomerBookings() {
  const webView = useRef<WebView<unknown>>(null);
  const [input, setInput] = useState('');
  const [invalidLink, setInvalidLink] = useState(false);
  const [portal, setPortal] = useState<CustomerBookingPortal | null>(null);
  const [loadFailure, setLoadFailure] = useState<'network' | 'unavailable' | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);

  usePreventRemove(canGoBack, () => webView.current?.goBack());

  function openLink() {
    const link = parseCustomerBookingLink(input);
    if (!link) {
      setInvalidLink(true);
      return;
    }

    Keyboard.dismiss();
    setInput('');
    setLoadFailure(null);
    setPortal(link);
  }

  function showLoadFailure(reason: 'network' | 'unavailable') {
    setCanGoBack(false);
    setLoadFailure(reason);
  }

  if (portal) {
    const enforcePortalLink = restrictManagedPortalLinks(portal.navigationPattern);

    return (
      <View style={styles.portal}>
        {loadFailure ? (
          <Screen
            title="Bokningarna kunde inte öppnas"
            subtitle={loadFailure === 'unavailable'
              ? 'Kontrollera att du använder den senaste bokningslänken från Proffera.'
              : 'Kontrollera internetanslutningen och försök igen.'}
          >
            {loadFailure === 'network' && (
              <AppButton label="Försök igen" onPress={() => setLoadFailure(null)} />
            )}
          </Screen>
        ) : (
          <WebView<unknown>
            ref={webView}
            source={{ uri: portal.uri }}
            incognito
            sharedCookiesEnabled={false}
            thirdPartyCookiesEnabled={false}
            allowFileAccess={false}
            mixedContentMode="never"
            originWhitelist={allOrigins}
            onShouldStartLoadWithRequest={({ url }) => allowsCustomerBookingNavigation(url, portal)}
            onOpenWindow={() => undefined}
            injectedJavaScriptBeforeContentLoaded={enforcePortalLink}
            injectedJavaScript={enforcePortalLink}
            onNavigationStateChange={({ canGoBack: previousPage }) => setCanGoBack(previousPage)}
            onError={() => showLoadFailure('network')}
            onHttpError={({ nativeEvent }) => {
              if (nativeEvent.statusCode === 404 && allowsCustomerBookingNavigation(nativeEvent.url, portal)) {
                showLoadFailure('unavailable');
              }
            }}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.primary} />
                <Text accessibilityLiveRegion="polite">Laddar dina bokningar…</Text>
              </View>
            )}
          />
        )}
        <View style={styles.portalActions}>
          <AppButton label="Byt bokningslänk" variant="outline" onPress={() => {
            setCanGoBack(false);
            setPortal(null);
          }} />
        </View>
      </View>
    );
  }

  return (
    <Screen title="Mina bokningar" subtitle="Klistra in länken till dina bokningar eller till ombokning från Proffera.">
      <Text style={styles.label}>Din bokningslänk</Text>
      <TextInput
        value={input}
        onChangeText={(value) => {
          setInput(value);
          setInvalidLink(false);
        }}
        onSubmitEditing={openLink}
        accessibilityLabel="Din bokningslänk"
        placeholder="Klistra in din länk"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        importantForAutofill="no"
        returnKeyType="go"
        secureTextEntry
        style={styles.input}
      />
      {invalidLink && (
        <Text accessibilityRole="alert" style={styles.error}>
          Kontrollera att du kopierade hela länken från Proffera.
        </Text>
      )}
      <AppButton label="Öppna mina bokningar" onPress={openLink} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  portal: { flex: 1, backgroundColor: colors.background },
  portalActions: { padding: 12, backgroundColor: colors.surface },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.background },
  label: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 10, backgroundColor: colors.surface, color: colors.text, fontSize: 16, padding: 12, marginBottom: 12 },
  error: { color: colors.text, fontSize: 15, marginBottom: 12 },
});
