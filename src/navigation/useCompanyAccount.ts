import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompanyPage } from './companyAccount';

export function useCompanyAccount() {
  const navigation = useNavigation<NativeStackNavigationProp<{ CompanyDashboard: { page: CompanyPage } }>>();
  return (page: CompanyPage) => navigation.navigate('CompanyDashboard', { page });
}
