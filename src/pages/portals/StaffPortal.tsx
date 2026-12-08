import { PortalLayout } from '../../components/layout/PortalLayout';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../config/routes';
import { ButtonLink, EmptyState } from '../../components/ui/DesignSystem';

export function StaffDashboardPage() {
  const { user, effectiveRole } = useAuth();
  return (
    <PortalLayout area="staff" breadcrumb="Dashboard">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#10243A]">Staff Task Workspace</h1>
          <p className="text-sm text-[#5C6F85] mt-1">
            Signed in as {user?.displayName || user?.email} ·{' '}
            {effectiveRole ? ROLE_LABELS[effectiveRole] : 'Staff'}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#DCE3EC] divide-y lg:divide-y-0 lg:divide-x divide-[#DCE3EC]">
          {[
            { label: 'Assigned tasks', val: 0 },
            { label: 'Assigned candidates', val: 0 },
            { label: 'Active applications', val: 0 },
            { label: 'Today appointments', val: 0 },
          ].map((k) => (
            <div key={k.label} className="p-5">
              <p className="text-xs text-[#5C6F85]">{k.label}</p>
              <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A] tabular-nums">
                {k.val}
              </p>
            </div>
          ))}
        </div>

        <EmptyState
          meta="Least-Privilege Isolation"
          title="No assigned records in your queue"
          description="Staff officers only see candidates, applications, and appointments explicitly assigned to their UID. Full task-assignment automation expands in Phase 5."
          actions={
            <ButtonLink to="/staff/profile" variant="outline">
              View Staff Profile
            </ButtonLink>
          }
        />
      </div>
    </PortalLayout>
  );
}

export function StaffProfilePage() {
  const { user, effectiveRole } = useAuth();
  return (
    <PortalLayout area="staff" breadcrumb="Staff Profile">
      <div className="max-w-xl bg-white border border-[#DCE3EC] p-7 space-y-4">
        <h1 className="text-xl font-bold text-[#10243A]">Officer Account Details</h1>
        <dl className="divide-y divide-[#EEF2F6] text-sm">
          <div className="py-3 flex justify-between">
            <dt className="text-[#5C6F85]">Name</dt>
            <dd className="font-medium text-[#10243A]">{user?.displayName || '—'}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#5C6F85]">Email</dt>
            <dd className="font-mono-data text-xs text-[#10243A]">{user?.email}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#5C6F85]">Assigned Role</dt>
            <dd className="font-medium text-[#10243A]">
              {effectiveRole ? ROLE_LABELS[effectiveRole] : 'Staff'}
            </dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#5C6F85]">Email Verified</dt>
            <dd className="text-[#15803D] font-medium">{user?.emailVerified ? 'Verified' : 'Pending'}</dd>
          </div>
        </dl>
      </div>
    </PortalLayout>
  );
}

export function StaffModulePlannedPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <PortalLayout area="staff" breadcrumb={title}>
      <EmptyState
        meta="Staff Portal · Phase 5"
        title={title}
        description={description}
        actions={
          <ButtonLink to="/staff/dashboard" variant="outline">
            Return to Staff Dashboard
          </ButtonLink>
        }
      />
    </PortalLayout>
  );
}
