import React from 'react';
import AppButton from '../components/AppButton';
import Screen from '../components/Screen';
import { useCompanyAccount } from '../navigation/useCompanyAccount';

export default function SettingsScreen() {
  const openCompanyPage = useCompanyAccount();

  return (
    <Screen title="Företagsinställningar" subtitle="Hantera företagets profil och de inställningar som ingår i din behörighet.">
      <AppButton label="Öppna företagets inställningar" onPress={() => openCompanyPage('settings')} />
    </Screen>
  );
}
