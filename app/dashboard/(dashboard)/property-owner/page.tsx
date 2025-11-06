import PropertyOwnerDashboard from './_components/property-owner-dashboard';
import RoleGuard from '../../_components/role-guard';

export const metadata = {
  title: 'Dashboard : Property Owner'
};

export default function PropertyOwnerPage() {
  return (
    <RoleGuard allowedRoles={['PROPERTY_OWNER']}>
      <PropertyOwnerDashboard />
    </RoleGuard>
  );
}
