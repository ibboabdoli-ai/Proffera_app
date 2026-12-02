import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AccountStackParamList } from '../navigation/AppNavigator';
import { profferaPreviewOrigin } from '../navigation/profferaPreview';
import { useCompanyAccount } from '../navigation/useCompanyAccount';
import { colors } from '../theme/colors';
import Screen from '../components/Screen';
import Card from '../components/Card';
import AppButton from '../components/AppButton';

export default function MyAccountScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AccountStackParamList, 'MyAccount'>>();
  const openCompanyPage = useCompanyAccount();

  return (
    <Screen>
      <Card label="För kunder">
        <Text style={styles.description}>Öppna din personliga bokningslänk för att se eller ändra din bokning.</Text>
        <AppButton label="Mina bokningar" onPress={() => navigation.navigate('CustomerBookings')} />
      </Card>

      <Card label="För företag">
        <Text style={styles.description}>Logga in med ditt Proffera-konto för att se företagets bokningar, kalender och kunder.</Text>
        <AppButton label="Öppna företagskonto" onPress={() => openCompanyPage('dashboard')} />
        {profferaPreviewOrigin && (
          <AppButton label="Företagets bokningar" variant="outline" style={styles.secondary}
            onPress={() => navigation.navigate('CompanyDashboard')} />
        )}
        <AppButton label="Inställningar" variant="outline" style={styles.secondary}
          onPress={() => navigation.navigate('Settings')} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  description: { color: colors.text, fontSize: 16, lineHeight: 23, marginBottom: 14 },
  secondary: { marginTop: 10 },
});
