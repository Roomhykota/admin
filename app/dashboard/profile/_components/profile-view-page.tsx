import PageContainer from '@/components/layout/page-container';
import ProfileUpdateForm from './profile-update-form';

export default function ProfileViewPage() {
  return (
    <PageContainer>
      <div className="space-y-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account settings and preferences.</p>
        </div>
        <ProfileUpdateForm />
      </div>
    </PageContainer>
  );
}
