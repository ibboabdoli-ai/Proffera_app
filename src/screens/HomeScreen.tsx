import React from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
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

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { width, fontScale } = useWindowDimensions();
  const showHeroPhoto = width >= 360 && fontScale < 1.3;
  const useWideCategories = fontScale >= 1.3;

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
          <View style={styles.heroIntro}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>Lokala företag</Text>
              <Text accessibilityRole="header" style={styles.heroTitle}>Vad behöver du hjälp med?</Text>
              <Text style={styles.heroLead}>Välj en tjänst och hitta företag nära dig.</Text>
            </View>
            {showHeroPhoto && (
              <Image
                source={require('../../assets/marketplace-hero-electrician.jpg')}
                accessible={false}
                resizeMode="cover"
                style={styles.heroImage}
              />
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hitta företag"
            accessibilityHint="Öppnar sökning efter tjänst och plats"
            onPress={() => navigation.navigate('CompanyDirectory')}
            style={({ pressed }) => [styles.searchCard, pressed && styles.pressed]}
          >
            <Ionicons name="search-outline" size={23} color={colors.surface} />
            <Text style={styles.searchTitle}>Hitta företag</Text>
            <Ionicons name="arrow-forward-outline" size={19} color={colors.surface} />
          </Pressable>
        </View>

        <View style={styles.popular}>
          <View style={styles.sectionHeading}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Populära tjänster</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Visa alla tjänster"
              onPress={() => navigation.navigate('CompanyDirectory')}
              style={({ pressed }) => [styles.showAll, pressed && styles.pressed]}
            >
              <Text style={styles.showAllText}>Visa alla</Text>
              <Ionicons name="arrow-forward-outline" size={15} color={colors.primary} />
            </Pressable>
          </View>
          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <Pressable
                key={category.service}
                accessibilityRole="button"
                accessibilityLabel={category.label}
                onPress={() => navigation.navigate('CompanyDirectory', { service: category.service })}
                style={({ pressed }) => [
                  styles.category,
                  useWideCategories && styles.categoryWide,
                  pressed && styles.categoryPressed,
                ]}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons name={category.icon} size={20} color={colors.primaryDark} />
                </View>
                <Text style={styles.categoryLabel}>{category.label}</Text>
              </Pressable>
            ))}
          </View>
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
              label="Om onlinebokning"
              variant="outline"
              onPress={() =>
                navigation.navigate('ServiceDetail', { serviceId: 'onlinebokning', serviceName: 'Onlinebokning' })
              }
              style={styles.secondaryAction}
            />
          </Card>

          <Text accessibilityRole="header" style={styles.moduleTitle}>Produktmoduler</Text>
          <View style={styles.moduleList}>
            {modules.map((module, index) => (
              <Pressable
                key={module.id}
                accessibilityRole="button"
                accessibilityLabel={`${module.name}. ${module.status}`}
                accessibilityState={{ disabled: module.status === 'Låst' }}
                disabled={module.status === 'Låst'}
                onPress={() => navigation.navigate('ServiceDetail', { serviceId: module.id, serviceName: module.name })}
                style={({ pressed }) => [styles.moduleRow, index > 0 && styles.moduleDivider, pressed && styles.categoryPressed]}
              >
                <Ionicons name={module.icon} size={20} color={colors.primaryDark} />
                <Text style={styles.moduleName}>{module.name}</Text>
                <Text style={[styles.moduleStatus, module.status === 'Aktiv' && styles.activeStatus]}>
                  {module.status}
                </Text>
                {module.status !== 'Låst' && <Ionicons name="chevron-forward-outline" size={15} color={colors.textMuted} />}
              </Pressable>
            ))}
          </View>
          <Text style={styles.footer}>© 2026 Proffera. Alla rättigheter förbehållna.</Text>
        </View>
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.surface },
  header: {
    minHeight: 52,
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  logo: { width: 118, height: 36 },
  content: { padding: 16, paddingBottom: 32 },
  hero: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  heroIntro: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroCopy: { flex: 1 },
  eyebrow: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.85,
    textTransform: 'uppercase',
    marginBottom: 7,
  },
  heroTitle: {
    color: colors.primaryDark,
    fontSize: 31,
    fontWeight: '800',
    lineHeight: 36,
    letterSpacing: -0.9,
  },
  heroLead: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 8 },
  heroImage: { width: '31%', maxWidth: 132, height: 138, borderRadius: 14 },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    marginTop: 16,
    borderRadius: 11,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchTitle: { flex: 1, color: colors.surface, fontSize: 16, fontWeight: '700' },
  popular: { paddingTop: 14 },
  sectionHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 8,
    marginBottom: 4,
  },
  sectionTitle: { flexShrink: 1, color: colors.primaryDark, fontSize: 21, fontWeight: '800' },
  showAll: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingLeft: 4 },
  showAllText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  category: {
    width: '32%',
    minHeight: 82,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 5,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 13,
    backgroundColor: colors.surface,
  },
  categoryWide: { width: '49%' },
  categoryPressed: { backgroundColor: colors.surfaceAlt },
  categoryIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  categoryLabel: { color: colors.text, fontWeight: '700', fontSize: 13, textAlign: 'center' },
  business: { paddingTop: 20 },
  businessCard: { marginBottom: 22 },
  businessTitle: { color: colors.primaryDark, fontSize: 22, fontWeight: '800' },
  businessLead: { color: colors.textMuted, fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 16 },
  secondaryAction: { marginTop: 10 },
  moduleTitle: { color: colors.primaryDark, fontSize: 20, fontWeight: '800', marginBottom: 10 },
  moduleList: { backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.cardBorder, overflow: 'hidden' },
  moduleRow: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  moduleDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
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
