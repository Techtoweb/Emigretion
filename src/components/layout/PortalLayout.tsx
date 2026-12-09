import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  ChevronRight,
  CreditCard,
  FileCheck2,
  FileText,
  Globe2,
  Handshake,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Bell,
  BarChart3,
  Settings,
  ShieldCheck,
  UserCheck,
  UserCircle,
  Users,
  Video,
  X,
  PlusSquare,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_ROLES, ROLE_LABELS, STAFF_ROLES } from '../../config/routes';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import type { PortalArea, UserRole } from '../../types/domain';
import { BrandMark } from '../ui/DesignSystem';

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}) {
  const { authReady, user, isAccountVerified, effectiveRole } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
        <div className="text-sm text-[#5C6F85]">Verifying session…</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!isAccountVerified) {
    return <Navigate to="/verify-email" state={{ from: location.pathname }} replace />;
  }

  const isVerifiedSuperAdmin = Boolean(
    user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
  );
  const isAdminOnlyRoute = Boolean(
    allowedRoles &&
      allowedRoles.length > 0 &&
      allowedRoles.every((role) => ADMIN_ROLES.includes(role)),
  );

  if (isAdminOnlyRoute && !isVerifiedSuperAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (allowedRoles && effectiveRole && !allowedRoles.includes(effectiveRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

interface SidebarLinkItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const CANDIDATE_LINKS: SidebarLinkItem[] = [
  { to: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/candidate/profile', label: 'My Profile', icon: UserCircle },
  { to: '/candidate/documents', label: 'My Documents', icon: FileCheck2 },
  { to: '/candidate/jobs', label: 'Job Search', icon: Briefcase },
  { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
  { to: '/candidate/applications', label: 'My Applications', icon: FileText },
  { to: '/candidate/immigration', label: 'Immigration Cases', icon: Globe2 },
  { to: '/candidate/appointments', label: 'Appointments', icon: Calendar },
  { to: '/candidate/payments', label: 'Payments & Invoices', icon: CreditCard },
  { to: '/candidate/notifications', label: 'Notifications', icon: Bell },
  { to: '/candidate/support', label: 'Support Center', icon: HelpCircle },
];

const EMPLOYER_LINKS: SidebarLinkItem[] = [
  { to: '/employer/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/employer/profile', label: 'Company Profile', icon: Building2 },
  { to: '/employer/verification', label: 'Verification', icon: ShieldCheck },
  { to: '/employer/jobs', label: 'Manage Jobs', icon: Briefcase, exact: true },
  { to: '/employer/jobs/new', label: 'Create Job', icon: PlusSquare },
  { to: '/employer/applicants', label: 'Applicants', icon: Users },
  { to: '/employer/interviews', label: 'Interviews', icon: Video },
];

const ADMIN_LINKS: SidebarLinkItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/candidates', label: 'Candidates', icon: Users },
  { to: '/admin/jobs', label: 'Jobs & Approvals', icon: Briefcase, exact: true },
  { to: '/admin/jobs/new', label: 'Publish Job', icon: PlusSquare },
  { to: '/admin/applications', label: 'Applications', icon: FileText },
  { to: '/admin/employers', label: 'Employers', icon: Building2 },
  { to: '/admin/immigration', label: 'Immigration', icon: Globe2 },
  { to: '/admin/documents', label: 'Documents', icon: FileCheck2 },
  { to: '/admin/partners', label: 'RL Partners', icon: Handshake },
  { to: '/admin/countries', label: 'Countries', icon: Globe2 },
  { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
  { to: '/admin/interviews', label: 'Interviews', icon: Video },
  { to: '/admin/staff', label: 'Staff & RBAC', icon: UserCheck },
  { to: '/admin/finance', label: 'Finance', icon: CreditCard },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/cms', label: 'CMS', icon: Layers },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const STAFF_LINKS: SidebarLinkItem[] = [
  { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/staff/tasks', label: 'Assigned Tasks', icon: CheckSquare },
  { to: '/staff/candidates', label: 'My Candidates', icon: Users },
  { to: '/staff/applications', label: 'My Applications', icon: FileText },
  { to: '/staff/appointments', label: 'My Appointments', icon: Calendar },
  { to: '/staff/profile', label: 'Staff Profile', icon: UserCircle },
];

const PORTAL_META: Record<
  Exclude<PortalArea, 'public' | 'system'>,
  { name: string; links: SidebarLinkItem[]; darkSidebar: boolean }
> = {
  candidate: { name: 'Candidate Portal', links: CANDIDATE_LINKS, darkSidebar: false },
  employer: { name: 'Employer Portal', links: EMPLOYER_LINKS, darkSidebar: false },
  admin: { name: 'Admin Panel', links: ADMIN_LINKS, darkSidebar: true },
  staff: { name: 'Staff Portal', links: STAFF_LINKS, darkSidebar: true },
};

export function PortalLayout({
  area,
  breadcrumb,
  actions,
  children,
}: {
  area: Exclude<PortalArea, 'public' | 'system'>;
  breadcrumb: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, effectiveRole, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const meta = PORTAL_META[area];
  const isDark = meta.darkSidebar;

  const isActive = (item: SidebarLinkItem) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div
        className={`h-16 px-5 flex items-center justify-between border-b shrink-0 ${
          isDark ? 'border-white/10' : 'border-[#DCE3EC]'
        }`}
      >
        <Link to="/" className="min-w-0">
          <BrandMark compact inverted={isDark} />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className={`lg:hidden p-1.5 rounded cursor-pointer ${
            isDark ? 'text-white/80 hover:text-white' : 'text-[#3B4E64] hover:text-[#10243A]'
          }`}
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className={`px-5 py-3 text-xs font-medium border-b ${
          isDark ? 'text-[#D6B36A] border-white/10' : 'text-[#5C6F85] border-[#EEF2F6]'
        }`}
      >
        {meta.name}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label={meta.name}>
        {meta.links.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-[4px] transition-colors ${
                active
                  ? isDark
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#10243A] text-white'
                  : isDark
                    ? 'text-white/75 hover:bg-white/8 hover:text-white'
                    : 'text-[#3B4E64] hover:bg-[#F5F7FA] hover:text-[#10243A]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Cross-portal switcher for Super Admin only */}
      {effectiveRole === 'super_admin' && (
        <div
          className={`px-4 py-3 border-t text-xs space-y-1 ${
            isDark ? 'border-white/10 text-white/65' : 'border-[#DCE3EC] text-[#5C6F85]'
          }`}
        >
          <p className="font-medium mb-1.5">Switch workspace</p>
          <div className="grid grid-cols-2 gap-1.5">
            {area !== 'admin' && (
              <Link to="/admin" className="hover:underline text-[#2563EB]">
                Admin
              </Link>
            )}
            {area !== 'staff' && (
              <Link to="/staff/dashboard" className="hover:underline text-[#2563EB]">
                Staff
              </Link>
            )}
            {area !== 'candidate' && (
              <Link to="/candidate/dashboard" className="hover:underline text-[#2563EB]">
                Candidate
              </Link>
            )}
            {area !== 'employer' && (
              <Link to="/employer/dashboard" className="hover:underline text-[#2563EB]">
                Employer
              </Link>
            )}
          </div>
        </div>
      )}

      <div
        className={`p-4 border-t shrink-0 space-y-2 ${
          isDark ? 'border-white/10' : 'border-[#DCE3EC]'
        }`}
      >
        <div className="min-w-0">
          <p
            className={`text-xs font-semibold truncate ${
              isDark ? 'text-white' : 'text-[#10243A]'
            }`}
          >
            {user?.displayName || user?.email}
          </p>
          <p className={`text-[11px] truncate ${isDark ? 'text-white/60' : 'text-[#5C6F85]'}`}>
            {effectiveRole ? ROLE_LABELS[effectiveRole] : 'Member'}
          </p>
        </div>
        <div className="flex items-center justify-between pt-1">
          <Link
            to="/"
            className={`inline-flex items-center gap-1 text-xs transition-colors ${
              isDark ? 'text-white/70 hover:text-white' : 'text-[#5C6F85] hover:text-[#10243A]'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Public site
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className={`inline-flex items-center gap-1 text-xs cursor-pointer transition-colors ${
              isDark ? 'text-white/70 hover:text-white' : 'text-[#5C6F85] hover:text-[#B91C1C]'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Desktop Sidebar (floating style for Admin Panel) */}
      <aside
        className={`hidden lg:flex flex-col w-[260px] shrink-0 ${
          area === 'admin'
            ? 'p-3 pr-0'
            : ''
        }`}
      >
        <div
          className={`flex flex-col w-full sticky top-0 ${
            area === 'admin'
              ? 'h-[calc(100vh-1.5rem)] top-3 bg-[#10243A] rounded-[6px] overflow-hidden'
              : isDark
                ? 'h-screen bg-[#10243A] border-r border-white/10'
                : 'h-screen bg-white border-r border-[#DCE3EC]'
          }`}
        >
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#081320]/60"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            className={`relative w-[272px] max-w-[85vw] h-full z-10 ${
              isDark ? 'bg-[#10243A]' : 'bg-white'
            }`}
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#DCE3EC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open portal navigation"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[#DCE3EC] rounded-[4px] text-[#10243A] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="text-[#5C6F85] whitespace-nowrap">{meta.name}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#9AA8B8] shrink-0" />
              <span className="font-semibold text-[#10243A] truncate">{breadcrumb}</span>
            </nav>
          </div>
          {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1240px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export { ADMIN_ROLES, STAFF_ROLES };
