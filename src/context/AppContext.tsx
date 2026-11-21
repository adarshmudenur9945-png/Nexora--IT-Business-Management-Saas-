import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Company, CompanyMember, UserRole, NotificationItem } from '../types';
import { DatabaseService } from '../lib/db';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface NavigationFilter {
  type?: string;
  status?: string;
  assigneeId?: string;
  clientId?: string;
  projectId?: string;
}

interface AppContextType {
  // Page routing (Home Page vs SaaS App)
  pageMode: 'home' | 'app';
  setPageMode: (mode: 'home' | 'app') => void;
  isAuthenticated: boolean;
  loginAsAdmin: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;

  company: Company;
  setCompanyId: (id: string) => void;
  allCompanies: Company[];
  currentUser: CompanyMember;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string, filter?: NavigationFilter) => void;
  activeFilter: NavigationFilter | null;
  clearActiveFilter: () => void;
  
  // Modals & Panels
  quickAddOpen: boolean;
  quickAddType: 'client' | 'project' | 'task' | 'invoice' | 'payment' | 'expense';
  openQuickAdd: (type: 'client' | 'project' | 'task' | 'invoice' | 'payment' | 'expense') => void;
  closeQuickAdd: () => void;
  
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  
  notificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // DB Sync trigger
  refreshVersion: number;
  triggerRefresh: () => void;
  resetDatabase: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [refreshVersion, setRefreshVersion] = useState(0);
  const triggerRefresh = useCallback(() => setRefreshVersion((v) => v + 1), []);

  const allCompanies = DatabaseService.getAllCompanies();
  const [currentCompanyId, setCurrentCompanyId] = useState<string>(
    allCompanies[0]?.id || 'comp-acrobyte-01'
  );

  const company = DatabaseService.getCompany(currentCompanyId) || allCompanies[0];
  const members = DatabaseService.getMembers(currentCompanyId);

  // Authentication & Home Page routing state
  const [pageMode, setPageMode] = useState<'home' | 'app'>('home');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Active user / role management
  const [currentRole, setCurrentRoleState] = useState<UserRole>('owner');
  const [activeUserOverride, setActiveUserOverride] = useState<CompanyMember | null>(null);
  
  // Find current active member for selected role or fallback
  const currentUser =
    activeUserOverride ||
    members.find((m) => m.role === currentRole) ||
    members[0] || {
      id: 'usr-adarsh-01',
      companyId: company.id,
      userId: 'usr-adarsh-01',
      name: 'Adarsh Mudenur',
      email: 'adarshmudenur9945@gmail.com',
      role: 'owner',
      phone: '+91 98765 43210',
      designation: 'Managing Director & Administrator',
      status: 'active' as const,
      joinedAt: '2026-01-01T09:00:00Z',
    };

  const loginAsAdmin = (email: string, password: string) => {
    const res = DatabaseService.authenticate(email, password);
    if (!res.success || !res.member) {
      return { success: false, error: res.error || 'Authentication failed' };
    }

    setIsAuthenticated(true);
    setActiveUserOverride(res.member);
    setCurrentRoleState(res.member.role);
    if (res.company) {
      setCurrentCompanyId(res.company.id);
    }
    setPageMode('app');
    addToast(`Welcome back, ${res.member.name}! Signed in as Administrator.`, 'success');
    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setActiveUserOverride(null);
    setPageMode('home');
    addToast('Signed out of admin portal.', 'info');
  };

  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
    setActiveUserOverride(null);
    addToast(`Switched active persona to ${role.replace('_', ' ').toUpperCase()}`, 'info');
  };

  const setCompanyId = (id: string) => {
    setCurrentCompanyId(id);
    setActiveUserOverride(null);
    const targetComp = DatabaseService.getCompany(id);
    if (targetComp) {
      addToast(`Switched workspace to "${targetComp.name}"`, 'info');
    }
    triggerRefresh();
  };

  // Navigation
  const [activeTab, setActiveTabState] = useState<string>('dashboard');
  const [activeFilter, setActiveFilter] = useState<NavigationFilter | null>(null);

  const setActiveTab = (tab: string, filter?: NavigationFilter) => {
    setActiveTabState(tab);
    if (filter) {
      setActiveFilter(filter);
    } else {
      setActiveFilter(null);
    }
  };

  const clearActiveFilter = () => setActiveFilter(null);

  // Quick Add
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<'client' | 'project' | 'task' | 'invoice' | 'payment' | 'expense'>('task');

  const openQuickAdd = (type: 'client' | 'project' | 'task' | 'invoice' | 'payment' | 'expense') => {
    setQuickAddType(type);
    setQuickAddOpen(true);
  };

  const closeQuickAdd = () => setQuickAddOpen(false);

  // Search Modal
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  // Notifications
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    setNotifications(DatabaseService.getNotifications(company.id));
  }, [company.id, refreshVersion]);

  const markNotificationRead = (id: string) => {
    DatabaseService.markNotificationRead(id);
    setNotifications(DatabaseService.getNotifications(company.id));
  };

  const markAllNotificationsRead = () => {
    DatabaseService.markAllNotificationsRead(company.id);
    setNotifications(DatabaseService.getNotifications(company.id));
    addToast('Marked all notifications as read', 'info');
  };

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const resetDatabase = () => {
    DatabaseService.resetToSeedData();
    triggerRefresh();
    addToast('Reset workspace to initial demo seed data', 'success');
  };

  // Keyboard shortcut Cmd+K or Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Automatically hydrate from Supabase cloud database
  useEffect(() => {
    DatabaseService.hydrateFromSupabase(currentCompanyId).then((hydrated) => {
      if (hydrated) {
        triggerRefresh();
      }
    });
  }, [currentCompanyId, triggerRefresh]);

  return (
    <AppContext.Provider
      value={{
        pageMode,
        setPageMode,
        isAuthenticated,
        loginAsAdmin,
        logout,
        company,
        setCompanyId,
        allCompanies,
        currentUser,
        currentRole,
        setCurrentRole,
        activeTab,
        setActiveTab,
        activeFilter,
        clearActiveFilter,
        quickAddOpen,
        quickAddType,
        openQuickAdd,
        closeQuickAdd,
        searchModalOpen,
        setSearchModalOpen,
        notificationsOpen,
        setNotificationsOpen,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        toasts,
        addToast,
        removeToast,
        refreshVersion,
        triggerRefresh,
        resetDatabase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
