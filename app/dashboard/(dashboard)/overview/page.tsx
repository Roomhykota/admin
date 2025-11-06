import SuperAdminDashboard from './_components/super-admin-dashboard';
import RoleGuard from '../../_components/role-guard';

export const metadata = {
  title: 'Dashboard : Super Admin'
};

export default function SuperAdminPage() {
  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <SuperAdminDashboard />
    </RoleGuard>
  );
}
