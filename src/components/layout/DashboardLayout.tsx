import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  X,
  PhoneCall,
  LayoutDashboard,
  UserRound,
  Stethoscope,
  ClipboardList,
  MessageSquare,
  Calendar,
  FileText,
  Pill,
  FolderOpen,
  Building2,
  HandHeart,
  ShieldAlert,
  Settings,
  Users,
  Clock,
  History,
  MapPin,
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  type LucideIcon,
} from 'lucide-react';
import { MediLifeLogo, UserAvatar } from '@/components/shared/Brand';
import { DemoModeBanner } from './DemoModeBanner';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { UserRole } from '@/types';

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  danger?: boolean;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  patient: [
    { label: 'Overview', to: '/patient', icon: LayoutDashboard, end: true },
    { label: 'My Health Profile', to: '/patient/profile', icon: UserRound },
    { label: 'Find Doctors', to: '/patient/doctors', icon: Stethoscope },
    { label: 'Consultation Requests', to: '/patient/requests', icon: ClipboardList },
    { label: 'Messages', to: '/patient/messages', icon: MessageSquare },
    { label: 'Appointments', to: '/patient/appointments', icon: Calendar },
    { label: 'Prescriptions', to: '/patient/prescriptions', icon: FileText },
    { label: 'Medicine Reminders', to: '/patient/reminders', icon: Pill },
    { label: 'Medical Reports', to: '/patient/reports', icon: FolderOpen },
    { label: 'Nearby Hospitals', to: '/patient/hospitals', icon: Building2 },
    { label: 'Financial Assistance', to: '/patient/financial-aid', icon: HandHeart },
    { label: 'Emergency SOS', to: '/patient/emergency', icon: ShieldAlert, danger: true },
    { label: 'Settings', to: '/patient/settings', icon: Settings },
  ],
  doctor: [
    { label: 'Overview', to: '/doctor', icon: LayoutDashboard, end: true },
    { label: 'My Profile', to: '/doctor/profile', icon: UserRound },
    { label: 'Consultation Requests', to: '/doctor/requests', icon: ClipboardList },
    { label: 'My Patients', to: '/doctor/patients', icon: Users },
    { label: 'Messages', to: '/doctor/messages', icon: MessageSquare },
    { label: 'Appointments', to: '/doctor/appointments', icon: Calendar },
    { label: 'Prescriptions', to: '/doctor/prescriptions', icon: FileText },
    { label: 'Availability', to: '/doctor/availability', icon: Clock },
    { label: 'Consultation History', to: '/doctor/history', icon: History },
    { label: 'Settings', to: '/doctor/settings', icon: Settings },
  ],
  ngo: [
    { label: 'Overview', to: '/ngo', icon: LayoutDashboard, end: true },
    { label: 'Financial Aid Requests', to: '/ngo/aid-requests', icon: HandHeart },
    { label: 'Beneficiaries', to: '/ngo/beneficiaries', icon: Users },
    { label: 'Partner Hospitals', to: '/ngo/hospitals', icon: Building2 },
    { label: 'ASHA Workers', to: '/ngo/asha-workers', icon: UserRound },
    { label: 'Village Management', to: '/ngo/villages', icon: MapPin },
    { label: 'Progress Reports', to: '/ngo/reports', icon: BarChart3 },
    { label: 'Settings', to: '/ngo/settings', icon: Settings },
  ],
  admin: [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Manage Users', to: '/admin/users', icon: Users },
    { label: 'Doctor Verification', to: '/admin/doctors', icon: ShieldCheck },
    { label: 'NGO Approvals', to: '/admin/ngos', icon: Building2 },
    { label: 'Consultations Monitor', to: '/admin/consultations', icon: ClipboardList },
    { label: 'Reported Accounts', to: '/admin/reports', icon: AlertTriangle },
    { label: 'Platform Settings', to: '/admin/settings', icon: Settings },
  ],
};

const ROLE_LABEL: Record<UserRole, string> = {
  patient: 'Patient Portal',
  doctor: 'Doctor Portal',
  ngo: 'NGO / ASHA Portal',
  admin: 'Admin Console',
};

export function DashboardLayout() {
  const {
    currentUser,
    data,
    mode,
    logout,
    loginDemoRole,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  if (!currentUser) return null;

  const navItems = ROLE_NAV[currentUser.role];
  const userNotifs = data.notifications.filter((n) => n.userId === currentUser.id).slice(0, 8);
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out', 'You have been securely signed out.');
    navigate('/');
  };

  const handleSwitchDemo = async (role: UserRole) => {
    setRoleSwitchOpen(false);
    const switched = await loginDemoRole(role);
    if (switched) {
      toast.success(`Switched to ${ROLE_LABEL[role]}`, `Signed in as ${switched.fullName}`);
      navigate(role === 'admin' ? '/admin' : `/${role}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F8]">
      <DemoModeBanner />
      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:shrink-0 border-r border-[#D8E4E6] bg-white sticky top-0 h-screen">
          <div className="flex h-[68px] items-center px-5 border-b border-[#E7EFF0]">
            <Link to="/">
              <MediLifeLogo size="sm" />
            </Link>
          </div>
          <div className="px-4 pt-4 pb-2">
            <span className="inline-block rounded-md bg-[#E6F3F5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0B3F2B]">
              {ROLE_LABEL[currentUser.role]}
            </span>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5" aria-label="Dashboard navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? item.danger
                          ? 'bg-[#FDECEC] text-[#DC3545]'
                          : 'bg-[#E6F3F5] text-[#0B3F2B]'
                        : item.danger
                          ? 'text-[#B82534] hover:bg-[#FDECEC]'
                          : 'text-[#395256] hover:bg-[#ECF4F5] hover:text-[#122628]'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-[#E7EFF0] p-3">
            <div className="flex items-center gap-2.5 rounded-lg p-2 bg-[#F4F8F8]">
              <UserAvatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#122628] truncate">{currentUser.fullName}</p>
                <p className="text-[11px] text-[#667D80] truncate">{currentUser.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="rounded-md p-1.5 text-[#597073] hover:bg-[#E1EBED] hover:text-[#DC3545] transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#122628]/40"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 flex w-[270px] flex-col bg-white h-full shadow-popover animate-fade-in">
              <div className="flex h-[64px] items-center justify-between px-4 border-b border-[#E7EFF0]">
                <MediLifeLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-1.5 text-[#597073] hover:bg-[#EBF3F4]"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="px-4 pt-3 pb-1">
                <span className="inline-block rounded-md bg-[#E6F3F5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0B3F2B]">
                  {ROLE_LABEL[currentUser.role]}
                </span>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                          isActive
                            ? item.danger
                              ? 'bg-[#FDECEC] text-[#DC3545]'
                              : 'bg-[#E6F3F5] text-[#0B3F2B]'
                            : item.danger
                              ? 'text-[#B82534] hover:bg-[#FDECEC]'
                              : 'text-[#395256] hover:bg-[#ECF4F5]'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
              <div className="border-t border-[#E7EFF0] p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D8E4E6] px-3 py-2 text-sm font-medium text-[#DC3545] hover:bg-[#FDECEC]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between gap-3 border-b border-[#D8E4E6] bg-white px-4 lg:px-7">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-lg p-2 text-[#122628] hover:bg-[#EBF3F4]"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:block truncate">
                <p className="text-sm font-semibold text-[#122628] truncate">
                  {ROLE_LABEL[currentUser.role]}
                </p>
                <p className="text-xs text-[#667D80] truncate">
                  {currentUser.villageOrCity}, {currentUser.state}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {currentUser.role === 'patient' && (
                <Link
                  to="/patient/emergency"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#FDECEC] px-3 py-1.5 text-xs font-semibold text-[#DC3545] border border-[#F3C2C7] hover:bg-[#fbdada] transition-colors"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Emergency 112 / 108
                </Link>
              )}

              {mode === 'demo' && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setRoleSwitchOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9D8DB] bg-[#F6FAFB] px-2.5 py-1.5 text-xs font-medium text-[#122628] hover:bg-[#E8F1F3] transition-colors"
                  >
                    Switch Role
                    <ChevronDown className="h-3.5 w-3.5 text-[#667D80]" />
                  </button>
                  {roleSwitchOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setRoleSwitchOpen(false)} />
                      <div className="absolute right-0 mt-2 z-20 w-48 rounded-xl border border-[#D3E0E3] bg-white p-1.5 shadow-popover animate-fade-in">
                        <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#667D80]">
                          Demo Role Switcher
                        </p>
                        {(['patient', 'doctor', 'ngo', 'admin'] as UserRole[]).map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => handleSwitchDemo(role)}
                            className={cn(
                              'w-full rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors',
                              currentUser.role === role
                                ? 'bg-[#E6F3F5] text-[#0B3F2B]'
                                : 'text-[#364F52] hover:bg-[#EEF5F6]'
                            )}
                          >
                            {ROLE_LABEL[role]}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative rounded-lg p-2 text-[#395256] hover:bg-[#EBF3F4] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-[#DC3545]" />
                  )}
                </button>
                {notifOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                    <div className="absolute right-0 mt-2 z-20 w-80 max-w-[90vw] rounded-xl border border-[#D3E0E3] bg-white shadow-popover animate-fade-in">
                      <div className="flex items-center justify-between border-b border-[#E7EFF0] px-4 py-3">
                        <h4 className="text-sm font-semibold text-[#122628]">Notifications</h4>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllNotificationsRead(currentUser.id)}
                            className="text-xs font-medium text-[#0E6A79] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#EAF1F2]">
                        {userNotifs.length === 0 ? (
                          <p className="p-4 text-xs text-[#667D80] text-center">No notifications yet.</p>
                        ) : (
                          userNotifs.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                setNotifOpen(false);
                                if (n.link) navigate(n.link);
                              }}
                              className={cn(
                                'w-full text-left px-4 py-3 hover:bg-[#F4F8F8] transition-colors',
                                !n.read && 'bg-[#EEF7F9]'
                              )}
                            >
                              <p className="text-xs font-semibold text-[#122628]">{n.title}</p>
                              <p className="text-xs text-[#597073] mt-0.5 line-clamp-2">{n.message}</p>
                              <p className="text-[11px] text-[#809699] mt-1">{formatRelativeTime(n.createdAt)}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <UserAvatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" className="hidden sm:flex" />
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
