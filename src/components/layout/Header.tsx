import React, { useState } from 'react';
import {
  Menu,
  Search,
  Plus,
  Bell,
  ChevronDown,
  RotateCcw,
  Building,
  CheckSquare,
  Users,
  FolderKanban,
  Receipt,
  CreditCard,
  Settings as SettingsIcon,
  Database,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SupabaseStatusModal } from '../common/SupabaseStatusModal';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileSidebar }) => {
  const {
    activeTab,
    setActiveTab,
    company,
    currentUser,
    currentRole,
    setSearchModalOpen,
    setNotificationsOpen,
    notifications,
    openQuickAdd,
    resetDatabase,
    setPageMode,
    logout,
  } = useApp();

  const [quickAddMenuOpen, setQuickAddMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const tabTitles: Record<string, string> = {
    dashboard: 'Business Dashboard',
    clients: 'Client Management',
    projects: 'Project Management',
    tasks: 'Employee & Task Management',
    team: 'Team Directory',
    invoices: 'Invoice & Billing Management',
    payments: 'Recorded Payments',
    expenses: 'Expense Management',
    settings: 'Company & Workspace Settings',
  };

  const hasFinanceAccess = currentRole === 'owner' || currentRole === 'project_manager';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 lg:px-8 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      {/* Left side: Mobile trigger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg lg:hidden"
          aria-label="Open mobile navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-800 hidden sm:inline">{company.name}</span>
          <span className="text-slate-300 hidden sm:inline">/</span>
          <h1 className="text-sm font-bold text-slate-900 tracking-tight">
            {tabTitles[activeTab] || 'Dashboard'}
          </h1>
        </div>
      </div>

      {/* Right side: Global Search, Quick Add, Notifications, User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Supabase Database Status */}
        <button
          onClick={() => setSupabaseModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
          title="Supabase PostgreSQL Database: Connected (kwsrvqaeyqvvhazvmnqb)"
        >
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span className="hidden lg:inline font-mono text-[11px]">Supabase</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </button>

        {/* Search Bar Button */}
        <button
          onClick={() => setSearchModalOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer group"
          title="Search anything (Cmd+K / Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
          <span className="hidden md:inline">Search clients, projects, tasks...</span>
          <span className="hidden sm:inline font-mono text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-400">
            ⌘K
          </span>
        </button>

        {/* Quick Add Menu */}
        <div className="relative">
          <button
            onClick={() => setQuickAddMenuOpen(!quickAddMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Quick Add</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>

          {quickAddMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setQuickAddMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Create Record
                </div>
                <button
                  onClick={() => {
                    openQuickAdd('task');
                    setQuickAddMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                >
                  <CheckSquare className="w-4 h-4 text-blue-600" />
                  <span>New Task</span>
                </button>
                <button
                  onClick={() => {
                    openQuickAdd('project');
                    setQuickAddMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                >
                  <FolderKanban className="w-4 h-4 text-indigo-600" />
                  <span>New Project</span>
                </button>
                <button
                  onClick={() => {
                    openQuickAdd('client');
                    setQuickAddMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                >
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>New Client</span>
                </button>
                {hasFinanceAccess && (
                  <>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={() => {
                        openQuickAdd('invoice');
                        setQuickAddMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                    >
                      <Receipt className="w-4 h-4 text-amber-600" />
                      <span>New Invoice</span>
                    </button>
                    <button
                      onClick={() => {
                        openQuickAdd('expense');
                        setQuickAddMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                    >
                      <CreditCard className="w-4 h-4 text-rose-600" />
                      <span>Record Expense</span>
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* Notifications Trigger */}
        <button
          onClick={() => setNotificationsOpen(true)}
          className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          title="Notifications"
          aria-label="View notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
            </span>
          )}
        </button>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2 p-1 pl-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold uppercase shadow-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-900 leading-tight">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-slate-500 capitalize">
                {currentRole.replace('_', ' ')}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {profileMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-900">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  <p className="text-[10px] text-blue-600 font-medium mt-0.5">
                    Workspace: {company.name}
                  </p>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setActiveTab('settings');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                  >
                    <SettingsIcon className="w-4 h-4 text-slate-400" />
                    <span>Company Settings</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('settings');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 text-left"
                  >
                    <Building className="w-4 h-4 text-slate-400" />
                    <span>Switch Workspace</span>
                  </button>
                  <button
                    onClick={() => {
                      setPageMode('home');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-blue-600 hover:bg-blue-50 text-left font-medium"
                  >
                    <span>← Back to Home Page</span>
                  </button>
                  <button
                    onClick={() => {
                      resetDatabase();
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-amber-600 hover:bg-amber-50 text-left"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-500" />
                    <span>Reset Demo Data</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={() => {
                      logout();
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 text-left font-semibold"
                  >
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Supabase Status & Setup Modal */}
      <SupabaseStatusModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
      />
    </header>
  );
};
