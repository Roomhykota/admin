import RoleGuard from '../../_components/role-guard';
import CityManagerDashboard from './_components/city-manager-dashboard';

export const metadata = {
  title: 'Dashboard : City Manager'
};

export default function CityManagerPage() {
  return (
    <RoleGuard allowedRoles={['CITY_MANAGER']}>
      <CityManagerDashboard />
    </RoleGuard>
  );
}
