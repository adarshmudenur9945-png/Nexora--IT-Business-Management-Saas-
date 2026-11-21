import React, { useState, useEffect } from 'react';
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  UploadCloud,
  DownloadCloud,
  ShieldCheck,
  Activity,
  Layers,
} from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { 
  checkSupabaseHealth, 
  SupabaseTableStatus, 
  SUPABASE_URL, 
  SUPABASE_ANON_KEY 
} from '../../lib/supabase';

interface SupabaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseStatusModal: React.FC<SupabaseStatusModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { company, addToast, triggerRefresh } = useApp();

  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<SupabaseTableStatus | null>(null);
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const fetchHealth = async () => {
    setLoading(true);
    const status = await checkSupabaseHealth();
    setHealth(status);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchHealth();
      setSyncMessage('');
    }
  }, [isOpen]);

  const handleCopySql = async () => {
    try {
      const res = await fetch('/supabase/migrations/003_complete_supabase_setup.sql');
      const sqlText = await res.text();
      await navigator.clipboard.writeText(sqlText);
      setCopied(true);
      addToast('Copied Supabase SQL migration script to clipboard!', 'success');
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback
      addToast('Migration script available in /supabase/migrations/003_complete_supabase_setup.sql', 'info');
    }
  };

  const handlePushToSupabase = async () => {
    setSyncing(true);
    setSyncMessage('Synchronizing all records to Supabase tables...');
    try {
      const res = await DatabaseService.pushAllToSupabase();
      if (res.success) {
        addToast('All workspace data successfully saved in your Supabase database!', 'success');
        setSyncMessage('Data successfully written to Supabase tables.');
      } else {
        addToast(
          'Some tables could not be updated. Please run the SQL migration script in your Supabase dashboard first.',
          'error'
        );
        setSyncMessage(res.errors[0] || 'Sync incomplete: please verify Supabase tables exist.');
      }
      fetchHealth();
    } catch (err: any) {
      addToast('Failed to sync: ' + (err.message || 'Check connection'), 'error');
      setSyncMessage('Sync error occurred.');
    } finally {
      setSyncing(false);
    }
  };

  const handlePullFromSupabase = async () => {
    setSyncing(true);
    setSyncMessage('Pulling latest data from Supabase...');
    try {
      const updated = await DatabaseService.hydrateFromSupabase(company.id);
      if (updated) {
        addToast('Updated local workspace from Supabase database!', 'success');
        triggerRefresh();
        setSyncMessage('Local state hydrated from Supabase.');
      } else {
        addToast('No new records found in Supabase or tables not yet populated.', 'info');
        setSyncMessage('No changes detected in Supabase.');
      }
    } catch (err: any) {
      addToast('Failed to pull: ' + err.message, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const projectId = 'kwsrvqaeyqvvhazvmnqb';
  const dashboardSqlUrl = `https://supabase.com/dashboard/project/${projectId}/sql/new`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Supabase Backend Connection"
      subtitle="Connected PostgreSQL cloud database and automatic synchronization"
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* Connection Header Box */}
        <div className="bg-[#0B1120] text-white p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-mono tracking-tight text-white flex items-center gap-2">
                  <span>Supabase Project: {projectId}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </h4>
                <p className="text-[11px] text-slate-400 font-mono truncate max-w-sm">
                  {SUPABASE_URL}
                </p>
              </div>
            </div>

            <button
              onClick={fetchHealth}
              disabled={loading}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Test Connection"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Publishable Key Active</span>
            </span>
            {health?.latencyMs !== undefined && (
              <span className="font-mono text-emerald-400 flex items-center gap-1">
                <Activity className="w-3 h-3" />
                <span>{health.latencyMs}ms response</span>
              </span>
            )}
          </div>
        </div>

        {/* Database Tables Status */}
        <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-600" />
              <h4 className="text-xs font-bold text-slate-800">Supabase Table Schema Status</h4>
            </div>
            {health?.allTablesReady ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>All Tables Ready</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                <span>Setup Required in SQL Editor</span>
              </span>
            )}
          </div>

          {/* Table Matrix */}
          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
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
              const ready = health?.tables?.[tbl];
              return (
                <div
                  key={tbl}
                  className={`p-2 rounded-lg border flex items-center justify-between text-[11px] ${
                    ready
                      ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="truncate">{tbl}</span>
                  {ready ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <span className="text-[10px] text-amber-600 font-sans font-medium">Pending</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Setup Instructions if tables need to be created */}
        {!health?.allTablesReady && (
          <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3 text-xs">
            <div className="flex items-start gap-2">
              <Database className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-blue-900">
                  Initialize Tables in your Supabase Project
                </h5>
                <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                  To allow Supabase to store records in distinct tables, execute the prepared migration script once in your Supabase SQL Editor:
                </p>
              </div>
            </div>

            <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-700 pl-1 font-medium">
              <li>
                Click{' '}
                <a
                  href={dashboardSqlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 font-bold underline inline-flex items-center gap-1"
                >
                  Open Supabase SQL Editor <ExternalLink className="w-3 h-3 inline" />
                </a>
              </li>
              <li>Click <strong>"New Query"</strong></li>
              <li>Paste the migration script and click <strong>"Run"</strong></li>
            </ol>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'SQL Script Copied!' : 'Copy Migration SQL Script'}</span>
              </button>

              <button
                type="button"
                onClick={fetchHealth}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>Verify Tables Now</span>
              </button>
            </div>
          </div>
        )}

        {/* Sync Controls */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h5 className="text-xs font-bold text-slate-900">Automatic Sync & Cloud Storage</h5>
              <p className="text-[11px] text-slate-500">
                All changes made on the site are automatically pushed to your Supabase database in real time.
              </p>
            </div>
          </div>

          {syncMessage && (
            <p className="text-xs font-mono text-blue-700 bg-blue-50 p-2 rounded border border-blue-200">
              {syncMessage}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              disabled={syncing}
              onClick={handlePushToSupabase}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{syncing ? 'Syncing...' : 'Push All Workspace Data to Supabase'}</span>
            </button>

            <button
              type="button"
              disabled={syncing}
              onClick={handlePullFromSupabase}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              <DownloadCloud className="w-4 h-4" />
              <span>Pull Data from Supabase</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            Status: Connected · Real-time PostgreSQL Enabled
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
