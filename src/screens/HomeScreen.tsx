import React from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { HomeStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import Screen from '../components/Screen';
import Card from '../components/Card';
import AppButton from '../components/AppButton';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Home'>;
type IconName = keyof typeof Ionicons.glyphMap;

const directoryUrl = 'https://www.proffera.se/foretag/listad';
const categories = [
  { label: 'Elektriker', service: 'elinstallation', icon: 'flash-outline' },
  { label: 'VVS & rörmokare', service: 'vvs', icon: 'water-outline' },
  { label: 'Städning', service: 'lokalvard', icon: 'sparkles-outline' },
  { label: 'Flytt & transport', service: 'flytthjalp', icon: 'cube-outline' },
  { label: 'Målare', service: 'malning', icon: 'color-palette-outline' },
  { label: 'Snickare', service: 'snickeri', icon: 'hammer-outline' },
] as const satisfies readonly { label: string; service: string; icon: IconName }[];

const modules = [
  { id: 'onlinebokning', name: 'Onlinebokning', status: 'Aktiv', icon: 'calendar-outline' },
  { id: 'kund-crm', name: 'Kund-CRM', status: 'Aktiv', icon: 'people-outline' },
  { id: 'ai-chattassistent', name: 'AI-chattassistent', status: 'Planerad', icon: 'chatbubbles-outline' },
  { id: 'automatiska-mejl', name: 'Automatiska mejl', status: 'Planerad', icon: 'mail-outline' },
  { id: 'qr-bokning', name: 'QR-bokning', status: 'Låst', icon: 'qr-code-outline' },
] as const satisfies readonly { id: string; name: string; status: string; icon: IconName }[];

function openDirectory(url: string) {
  void Linking.openURL(url).catch(() => {
    Alert.alert('Kunde inte öppna företagslistan', 'Öppna proffera.se i webbläsaren och försök igen.');
  });
}

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/marketplace-proffera-logo.png')}
          accessibilityLabel="Proffera"
          accessible
          resizeMode="contain"
          style={styles.logo}
        />
      </View>
      <Screen style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Lokala företag. Verifierade uppgifter.</Text>
          <Text accessibilityRole="header" style={styles.heroTitle}>Vad behöver du hjälp med?</Text>
          <Text style={styles.heroLead}>Hitta företag, boka tid eller få offerter – gratis.</Text>

          <Pressable
            accessibilityRole="link"
            accessibilityHint="Öppnar i webbläsaren"
            onPress={() => openDirectory(directoryUrl)}
            style={({ pressed }) => [styles.searchCard, pressed && styles.pressed]}
          >
            <View style={styles.searchIcon}>
              <Ionicons name="search-outline" size={24} color={colors.surface} />
            </View>
            <View style={styles.searchCopy}>
              <Text style={styles.searchTitle}>Hitta företag</Text>
              <Text style={styles.searchDetail}>Sök på proffera.se</Text>
            </View>
            <Ionicons name="open-outline" size={18} color={colors.primaryDark} />
          </Pressable>
        </View>
        <Image
          source={require('../../assets/marketplace-hero-electrician.jpg')}
          resizeMode="cover"
          style={styles.heroImage}
        />

        <View style={styles.popular}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Populära tjänster</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRail}>
            {categories.map((category) => (
              <Pressable
                key={category.service}
                accessibilityRole="link"
                accessibilityHint="Öppnar företagslistan i webbläsaren"
                onPress={() => openDirectory(directoryUrl + '?service=' + category.service)}
                style={({ pressed }) => [styles.category, pressed && styles.pressed]}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons name={category.icon} size={23} color={colors.primaryDark} />
                </View>
                <Text style={styles.categoryLabel}>{category.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.business}>
          <Card label="För företag" style={styles.businessCard}>
            <Text accessibilityRole="header" style={styles.businessTitle}>Vill du få fler kunder via Proffera?</Text>
            <Text style={styles.businessLead}>Hantera bokningar, offerter, kunder och jobb från samma arbetsyta.</Text>
            <AppButton
              label="Boka demo"
              onPress={() => navigation.navigate('Booking', { serviceId: 'demo', serviceName: 'Demo' })}
            />
            <AppButton
              label="Se tjänster"
              variant="outline"
              onPress={() =>
                navigation.navigate('ServiceDetail', { serviceId: 'onlinebokning', serviceName: 'Onlinebokning' })
              }
              style={styles.secondaryAction}
            />
          </Card>

          <Text accessibilityRole="header" style={styles.sectionTitle}>Produktmoduler</Text>
          {modules.map((module) => (
            <Pressable
              key={module.id}
              accessibilityRole="button"
              accessibilityState={{ disabled: module.status === 'Låst' }}
              disabled={module.status === 'Låst'}
              onPress={() => navigation.navigate('ServiceDetail', { serviceId: module.id, serviceName: module.name })}
              style={({ pressed }) => [styles.moduleRow, pressed && styles.pressed]}
            >
              <Ionicons name={module.icon} size={22} color={colors.primaryDark} />
              <Text style={styles.moduleName}>{module.name}</Text>
              <Text style={[styles.moduleStatus, module.status === 'Aktiv' && styles.activeStatus]}>
                {module.status}
              </Text>
            </Pressable>
          ))}
          <Text style={styles.footer}>© 2026 Proffera. Alla rättigheter förbehållna.</Text>
        </View>
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.surface },
  header: {
    minHeight: 58,
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  logo: { width: 112, height: 34 },
  content: { padding: 0, paddingBottom: 32 },
  hero: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  heroTitle: {
    color: colors.primaryDark,
    fontSize: 38,
    fontWeight: '800',
    lineHeight: 42,
    letterSpacing: -1.3,
    marginBottom: 10,
  },
  heroLead: { color: colors.textMuted, fontSize: 16, lineHeight: 24, marginBottom: 20 },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 70,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 14,
    backgroundColor: colors.surface,
    padding: 12,
  },
  searchIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  searchCopy: { flex: 1 },
  searchTitle: { color: colors.primaryDark, fontSize: 16, fontWeight: '700' },
  searchDetail: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  heroImage: { width: '100%', height: 170 },
  popular: { paddingVertical: 21, paddingHorizontal: 20, backgroundColor: colors.surface },
  sectionTitle: { color: colors.primaryDark, fontSize: 22, fontWeight: '800', marginBottom: 14 },
  categoryRail: { gap: 8, paddingBottom: 2 },
  category: { alignItems: 'center', gap: 7, width: 83, paddingVertical: 2 },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderColor: colors.cardBorder,
    borderWidth: 1,
  },
  categoryLabel: { color: colors.text, fontWeight: '600', fontSize: 13, textAlign: 'center' },
  business: { paddingHorizontal: 20, paddingTop: 22 },
  businessCard: { marginBottom: 22 },
  businessTitle: { color: colors.primaryDark, fontSize: 22, fontWeight: '800' },
  businessLead: { color: colors.textMuted, fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 16 },
  secondaryAction: { marginTop: 10 },
  moduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  moduleName: { color: colors.text, fontSize: 14, fontWeight: '500', flex: 1 },
  moduleStatus: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  activeStatus: { color: colors.success },
  pressed: { opacity: 0.7 },
  footer: {
    color: colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 32,
  },
});
