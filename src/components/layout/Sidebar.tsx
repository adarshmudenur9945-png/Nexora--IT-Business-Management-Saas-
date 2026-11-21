import React from 'react';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  UserRound,
  Receipt,
  Wallet,
  CreditCard,
  Settings,
  ChevronDown,
  Building2,
  ShieldCheck,
  Briefcase,
  UserCheck,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { DatabaseService } from '../../lib/db';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (o: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const {
    company,
    setCompanyId,
    allCompanies,
    currentRole,
    setCurrentRole,
    activeTab,
    setActiveTab,
    currentUser,
  } = useApp();

  const metrics = DatabaseService.getDashboardMetrics(company.id);

  // Permission rules:
  // - Owner: All modules
  // - Project Manager: Dashboard, Clients, Projects, Tasks, Team, plus limited financial views if allowed
  // - Employee: Dashboard (personal), Projects (assigned), Tasks (assigned), Team (directory). Invoices/Payments/Expenses hidden by default.
  const hasFinanceAccess = currentRole === 'owner' || currentRole === 'project_manager';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users, badge: metrics.totalClients },
    { id: 'projects', label: 'Projects', icon: FolderKanban, badge: metrics.activeProjects },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: metrics.openTasks, alert: metrics.overdueTasks > 0 },
    { id: 'team', label: 'Team Members', icon: UserRound },
    ...(hasFinanceAccess
      ? [
          { id: 'invoices', label: 'Invoices', icon: Receipt },
          { id: 'payments', label: 'Payments', icon: Wallet },
          { id: 'expenses', label: 'Expenses', icon: CreditCard },
        ]
      : []),
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    if (mobileOpen) setMobileOpen(false);
  };

  const roleLabels: Record<UserRole, { label: string; icon: any; color: string }> = {
    owner: { label: 'Owner / Admin', icon: ShieldCheck, color: 'text-amber-400 bg-amber-950/40 border-amber-800' },
    project_manager: { label: 'Project Manager', icon: Briefcase, color: 'text-blue-400 bg-blue-950/40 border-blue-800' },
    employee: { label: 'Developer / Employee', icon: UserCheck, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800' },
  };

  const currentRoleInfo = roleLabels[currentRole];
  const RoleIcon = currentRoleInfo.icon;

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-[#0F172A] text-slate-300 border-r border-slate-800 transition-all duration-200 ease-in-out ${
          collapsed ? 'w-18' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/80 bg-[#0B1120]">
          {!collapsed ? (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-xs shrink-0 tracking-wider">
                N
              </div>
              <div className="flex flex-col truncate">
                <span className="text-base font-bold text-white tracking-tight leading-none">
                  NEXORA
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase mt-1">
                  IT Business SaaS
                </span>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-xs mx-auto">
              N
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-md transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Workspace Switcher */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-2">
            <div className="relative group">
              <label className="text-[10px] uppercase font-semibold text-slate-400 px-2 tracking-wider">
                Workspace
              </label>
              <div className="mt-1 flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1 rounded bg-blue-950 text-blue-400 border border-blue-900/50 shrink-0">
                    <Building2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-white truncate">{company.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{company.tagline || 'IT Services'}</p>
                  </div>
                </div>
                <select
                  aria-label="Select company workspace"
                  value={company.id}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                >
                  {allCompanies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.currency})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 pointer-events-none" />
              </div>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                } ${collapsed ? 'justify-center px-2' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {!collapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && (
                  <span
                    className={`ml-auto text-[11px] font-mono px-1.5 py-0.2 rounded ${
                      isActive
                        ? 'bg-blue-700/80 text-white'
                        : item.alert
                        ? 'bg-rose-950 text-rose-300 border border-rose-900'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Interactive Persona / Role Switcher for QA and Demo */}
        <div className="p-3 border-t border-slate-800 bg-[#0B1120]/70">
          {!collapsed ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                  Test Role Persona
                </span>
                <span className="text-[10px] text-blue-400 font-mono">RBAC Live</span>
              </div>
              <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                {(['owner', 'project_manager', 'employee'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setCurrentRole(r)}
                    className={`py-1 px-1.5 text-[10px] font-medium rounded text-center transition-all ${
                      currentRole === r
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {r === 'owner' ? 'Owner' : r === 'project_manager' ? 'PM' : 'Dev'}
                  </button>
                ))}
              </div>

              {/* Current Persona Badge */}
              <div className={`flex items-center gap-2 p-2 rounded-lg border ${currentRoleInfo.color}`}>
                <RoleIcon className="w-4 h-4 shrink-0" />
                <div className="truncate min-w-0">
                  <p className="text-xs font-semibold leading-none truncate">{currentUser.name}</p>
                  <p className="text-[10px] opacity-80 mt-0.5 truncate">{currentRoleInfo.label}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div
                className={`w-8 h-8 rounded-lg border flex items-center justify-center ${currentRoleInfo.color}`}
                title={`Active: ${currentRoleInfo.label}`}
              >
                <RoleIcon className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
