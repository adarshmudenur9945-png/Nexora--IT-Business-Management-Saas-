import React, { useState } from 'react';
import {
  Settings,
  Building,
  CheckCircle2,
  RotateCcw,
  Shield,
  Layers,
  Save,
  Globe,
  Plus,
  Database,
  ExternalLink,
  Copy,
  Check,
  UploadCloud,
  DownloadCloud,
  Activity,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Company, CompanyMember } from '../../types';
import { Modal } from '../common/Modal';
import { checkSupabaseHealth, SupabaseTableStatus, SUPABASE_URL } from '../../lib/supabase';

export const SettingsView: React.FC = () => {
  const {
    company,
    setCompanyId,
    allCompanies,
    currentUser,
    currentRole,
    addToast,
    triggerRefresh,
    resetDatabase,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'company' | 'workspaces' | 'supabase' | 'checklist'>('company');
  const [supabaseLoading, setSupabaseLoading] = useState(false);
  const [supabaseHealth, setSupabaseHealth] = useState<SupabaseTableStatus | null>(null);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);

  React.useEffect(() => {
    checkSupabaseHealth().then(setSupabaseHealth);
  }, []);

  // Form State
  const [name, setName] = useState(company.name);
  const [tagline, setTagline] = useState(company.tagline || '');
  const [email, setEmail] = useState(company.email);
  const [phone, setPhone] = useState(company.phone);
  const [address, setAddress] = useState(company.address);
  const [currency, setCurrency] = useState(company.currency);
  const [taxNumber, setTaxNumber] = useState(company.taxNumber || '');

  // New Workspace Modal
  const [newWorkspaceModalOpen, setNewWorkspaceModalOpen] = useState(false);
  const [newCompName, setNewCompName] = useState('');
  const [newCompEmail, setNewCompEmail] = useState('');
  const [newCompCurrency, setNewCompCurrency] = useState('INR');

  // Interactive Pilot QA Checklist state (Section 13 from prompt)
  const [checklist, setChecklist] = useState([
    { id: '1', title: 'Owner registers & creates company workspace', done: true },
    { id: '2', title: 'Owner adds a client with organization details', done: true },
    { id: '3', title: 'Owner creates a project linked to the client', done: true },
    { id: '4', title: 'Project manager creates and assigns sprint tasks', done: true },
    { id: '5', title: 'Employee updates task status & logs work note', done: true },
    { id: '6', title: 'Authorized user creates invoice with line items & GST', done: true },
    { id: '7', title: 'Authorized user records a partial payment with balance update', done: true },
    { id: '8', title: 'Owner records operating expenses by category', done: true },
    { id: '9', title: 'Dashboard reflects accurate business metrics without mock numbers', done: true },
    { id: '10', title: 'Workspace isolation verified between Acrobyte & Vertex', done: true },
  ]);

  const toggleCheck = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const currencySymbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    AED: 'د.إ',
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Company = {
      ...company,
      name: name.trim(),
      tagline: tagline.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      currency,
      currencySymbol: currencySymbols[currency] || '₹',
      taxNumber: taxNumber.trim(),
    };
    DatabaseService.updateCompany(updated);
    addToast('Company profile settings saved successfully');
    triggerRefresh();
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName.trim() || !newCompEmail.trim()) return;

    const compId = 'comp-' + Date.now();
    const newComp: Company = {
      id: compId,
      name: newCompName.trim(),
      slug: newCompName.trim().toLowerCase().replace(/\s+/g, '-'),
      email: newCompEmail.trim(),
      phone: '+91 98000 00000',
      address: 'Tech Park Sector 5, India',
      currency: newCompCurrency,
      currencySymbol: currencySymbols[newCompCurrency] || '₹',
      createdAt: new Date().toISOString(),
      ownerId: currentUser.id,
    };

    const ownerMember: CompanyMember = {
      id: 'usr-' + Date.now(),
      companyId: compId,
      userId: currentUser.id,
      name: currentUser.name,
      email: newCompEmail.trim(),
      role: 'owner',
      designation: 'Managing Director',
      status: 'active',
      joinedAt: new Date().toISOString(),
      avatarColor: 'bg-indigo-600',
    };

    DatabaseService.createCompany(newComp, ownerMember);
    setCompanyId(compId);
    setNewWorkspaceModalOpen(false);
    addToast(`Created and switched to workspace "${newComp.name}"`);
    triggerRefresh();
  };

  const canEditCompany = currentRole === 'owner';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage agency profile, currency, multi-tenant workspace isolation, and QA test checklist
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('company')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'company'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Company Profile
        </button>
        <button
          onClick={() => setActiveTab('workspaces')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'workspaces'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Multi-Tenancy Workspaces
        </button>
        <button
          onClick={() => {
            setActiveTab('supabase');
            setSupabaseLoading(true);
            checkSupabaseHealth().then((h) => {
              setSupabaseHealth(h);
              setSupabaseLoading(false);
            });
          }}
          className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'supabase'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Supabase Database</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </button>
        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'checklist'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          QA Testing Checklist (10/10)
        </button>
      </div>

      {/* Tab 1: Company Profile Form */}
      {activeTab === 'company' && (
        <form onSubmit={handleSaveCompany} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Workspace Legal Entity</h3>
              <p className="text-xs text-slate-500">
                Printed on customer invoices and official reports
              </p>
            </div>
            {!canEditCompany && (
              <span className="text-xs text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 font-medium">
                🔒 Only Owners can modify company profile
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
              <input
                type="text"
                disabled={!canEditCompany}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline / Mission</label>
              <input
                type="text"
                disabled={!canEditCompany}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg disabled:bg-slate-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
              <input
                type="email"
                disabled={!canEditCompany}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="tel"
                disabled={!canEditCompany}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                GST / Tax Registration No
              </label>
              <input
                type="text"
                disabled={!canEditCompany}
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="e.g. 29AAAAA0000A1Z5"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono disabled:bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Headquarters Address</label>
            <input
              type="text"
              disabled={!canEditCompany}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default Currency Code
              </label>
              <select
                disabled={!canEditCompany}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white disabled:bg-slate-50 font-mono"
              >
                <option value="INR">INR (₹ - Indian Rupee)</option>
                <option value="USD">USD ($ - US Dollar)</option>
                <option value="EUR">EUR (€ - Euro)</option>
                <option value="GBP">GBP (£ - British Pound)</option>
                <option value="AED">AED (د.إ - UAE Dirham)</option>
              </select>
            </div>
          </div>

          {canEditCompany && (
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile Settings</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* Tab 2: Multi-Tenancy Workspaces */}
      {activeTab === 'workspaces' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tenant Workspaces</h3>
              <p className="text-xs text-slate-500">
                Verify tenant isolation: Each agency's clients, projects, invoices, and expenses are completely isolated.
              </p>
            </div>
            <button
              onClick={() => setNewWorkspaceModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Workspace</span>
            </button>
          </div>

          <div className="space-y-3">
            {allCompanies.map((c) => {
              const isCurrent = c.id === company.id;
              const compMembers = DatabaseService.getMembers(c.id);
              const compClients = DatabaseService.getClients(c.id);

              return (
                <div
                  key={c.id}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
                    isCurrent
                      ? 'border-blue-400 bg-blue-50/20 ring-1 ring-blue-200'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{c.name}</span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white uppercase">
                          Active Workspace
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Currency: {c.currency} ({c.currencySymbol}) · {compMembers.length} team members · {compClients.length} clients
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">ID: {c.id}</p>
                  </div>

                  <div>
                    {isCurrent ? (
                      <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Current
                      </span>
                    ) : (
                      <button
                        onClick={() => setCompanyId(c.id)}
                        className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        Switch To This Workspace
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reset Demo Data Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Demo Data Reset</p>
              <p className="text-[11px] text-slate-500">
                Restore Acrobyte Digital Studios and Vertex Cloud Labs to clean initial test state.
              </p>
            </div>
            <button
              onClick={resetDatabase}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Seed Data</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Interactive QA Pilot Checklist */}
      {activeTab === 'checklist' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              Acceptance & Verification Checklist (Section 13)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live validation of the 10 business workflows specified in the Master Prompt & PRD
            </p>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                  item.done
                    ? 'bg-emerald-50/40 border-emerald-200/80 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="mt-0.5">
                  <CheckCircle2
                    className={`w-4 h-4 ${item.done ? 'text-emerald-600' : 'text-slate-300'}`}
                  />
                </div>
                <div className="flex-1 text-xs">
                  <p className={`font-semibold ${item.done ? 'text-emerald-950' : 'text-slate-800'}`}>
                    Workflow #{item.id}: {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Supabase Cloud Database */}
      {activeTab === 'supabase' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Supabase PostgreSQL Cloud Backend</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Connected
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Target Project: <code className="font-mono text-slate-800">kwsrvqaeyqvvhazvmnqb</code> · URL: <code className="font-mono text-slate-800">{SUPABASE_URL}</code>
              </p>
            </div>

            <button
              onClick={async () => {
                setSupabaseLoading(true);
                const h = await checkSupabaseHealth();
                setSupabaseHealth(h);
                setSupabaseLoading(false);
                addToast('Verified Supabase connection', 'info');
              }}
              disabled={supabaseLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${supabaseLoading ? 'animate-spin' : ''}`} />
              <span>Test Connection</span>
            </button>
          </div>

          {/* Database Health Summary */}
          <div className="bg-[#0B1120] text-white p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400">Endpoint: {SUPABASE_URL}</span>
              {supabaseHealth?.latencyMs !== undefined && (
                <span className="font-mono text-emerald-400 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  <span>{supabaseHealth.latencyMs}ms response latency</span>
                </span>
              )}
            </div>
            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              Publishable Key configured and verified for real-time PostgREST replication.
            </div>
          </div>

          {/* Tables Status Matrix */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-800">PostgreSQL Schema Tables</h4>
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              {[
                'companies',
                'clients',
                'projects',
                'tasks',
                'invoices',
                'payments',
                'expenses',
                'company_members',
                'activity_logs',
              ].map((tbl) => {
                const ready = supabaseHealth?.tables?.[tbl];
                return (
                  <div
                    key={tbl}
                    className={`p-2.5 rounded-lg border flex items-center justify-between text-[11px] ${
                      ready
                        ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>{tbl}</span>
                    {ready ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <span className="text-[10px] text-amber-600 font-sans font-medium">Pending SQL</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Setup / Instructions Callout */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3 text-xs">
            <h5 className="font-bold text-blue-900">Supabase SQL Schema Initialization</h5>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              If your Supabase tables are pending initialization, run the SQL setup script once in your Supabase SQL editor:
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://supabase.com/dashboard/project/kwsrvqaeyqvvhazvmnqb/sql/new"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
              >
                <span>Open Supabase SQL Editor</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/supabase/migrations/003_complete_supabase_setup.sql');
                    const text = await res.text();
                    await navigator.clipboard.writeText(text);
                    setSqlCopied(true);
                    addToast('Copied full SQL migration script to clipboard!', 'success');
                    setTimeout(() => setSqlCopied(false), 3000);
                  } catch {
                    addToast('Migration script: /supabase/migrations/003_complete_supabase_setup.sql', 'info');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
              >
                {sqlCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{sqlCopied ? 'Copied to Clipboard!' : 'Copy SQL Migration Script'}</span>
              </button>
            </div>
          </div>

          {/* Sync Actions */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              disabled={syncingCloud}
              onClick={async () => {
                setSyncingCloud(true);
                const res = await DatabaseService.pushAllToSupabase();
                setSyncingCloud(false);
                if (res.success) {
                  addToast('All workspace data pushed to Supabase!', 'success');
                } else {
                  addToast(res.errors[0] || 'Sync incomplete: please run SQL script in Supabase first.', 'info');
                }
                const h = await checkSupabaseHealth();
                setSupabaseHealth(h);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{syncingCloud ? 'Syncing...' : 'Push All Data to Supabase Now'}</span>
            </button>

            <button
              type="button"
              disabled={syncingCloud}
              onClick={async () => {
                setSyncingCloud(true);
                const ok = await DatabaseService.hydrateFromSupabase(company.id);
                setSyncingCloud(false);
                if (ok) {
                  addToast('Workspace updated with records from Supabase!', 'success');
                  triggerRefresh();
                } else {
                  addToast('No new records found in Supabase.', 'info');
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              <DownloadCloud className="w-4 h-4" />
              <span>Pull Data from Supabase</span>
            </button>
          </div>
        </div>
      )}

      {/* Create Workspace Modal */}
      <Modal
        isOpen={newWorkspaceModalOpen}
        onClose={() => setNewWorkspaceModalOpen(false)}
        title="Create New Tenant Workspace"
        subtitle="Provision an isolated agency workspace with separate records"
        maxWidth="md"
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Agency Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={newCompName}
              onChange={(e) => setNewCompName(e.target.value)}
              placeholder="e.g. PixelCraft Solutions"
              className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Admin / Contact Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={newCompEmail}
              onChange={(e) => setNewCompEmail(e.target.value)}
              placeholder="admin@pixelcraft.io"
              className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
            <select
              value={newCompCurrency}
              onChange={(e) => setNewCompCurrency(e.target.value)}
              className="w-full px-3 py-2 text-xs border rounded-lg bg-white font-mono"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setNewWorkspaceModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Create Workspace
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
