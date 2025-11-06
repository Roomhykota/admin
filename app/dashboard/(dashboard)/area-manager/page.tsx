import AreaManagerDashboard from './_components/area-manager-dashboard';
import RoleGuard from '../../_components/role-guard';

export const metadata = {
  title: 'Dashboard : Area Manager'
};

export default function AreaManagerPage() {
  return (
    <RoleGuard allowedRoles={['AREA_MANAGER']}>
      <AreaManagerDashboard />
    </RoleGuard>
  );
}
