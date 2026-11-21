import React, { useState, useMemo } from 'react';
import { Search, X, Users, FolderKanban, CheckSquare, Receipt, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';

export const GlobalSearchModal: React.FC = () => {
  const { searchModalOpen, setSearchModalOpen, company, setActiveTab } = useApp();
  const [query, setQuery] = useState('');

  const clients = DatabaseService.getClients(company.id);
  const projects = DatabaseService.getProjects(company.id);
  const tasks = DatabaseService.getTasks(company.id);
  const invoices = DatabaseService.getInvoices(company.id);

  const filteredResults = useMemo(() => {
    if (!query.trim()) return { clients: [], projects: [], tasks: [], invoices: [] };
    const q = query.toLowerCase();

    return {
      clients: clients.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.organization.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      ),
      projects: projects.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      ),
      tasks: tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      ),
      invoices: invoices.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(q) ||
          (i.notes && i.notes.toLowerCase().includes(q))
      ),
    };
  }, [query, clients, projects, tasks, invoices]);

  if (!searchModalOpen) return null;

  const handleSelect = (tab: string) => {
    setActiveTab(tab);
    setSearchModalOpen(false);
    setQuery('');
  };

  const hasAnyResults =
    filteredResults.clients.length > 0 ||
    filteredResults.projects.length > 0 ||
    filteredResults.tasks.length > 0 ||
    filteredResults.invoices.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={() => {
          setSearchModalOpen(false);
          setQuery('');
        }}
      />
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-10">
        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-slate-100 gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clients, projects, tasks, invoices..."
            className="w-full text-sm text-slate-900 bg-transparent placeholder-slate-400 focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline font-mono text-[10px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">
            ESC
          </kbd>
        </div>

        {/* Results view */}
        <div className="max-h-96 overflow-y-auto p-3 divide-y divide-slate-100">
          {!query.trim() ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Type to search anything in <span className="font-semibold text-slate-600">{company.name}</span>
            </div>
          ) : !hasAnyResults ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No matching records found for "{query}"
            </div>
          ) : (
            <>
              {/* Clients */}
              {filteredResults.clients.length > 0 && (
                <div className="py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                    <Users className="w-3 h-3 text-slate-400" />
                    Clients ({filteredResults.clients.length})
                  </div>
                  {filteredResults.clients.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleSelect('clients')}
                      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-left text-xs transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{c.name}</p>
                        <p className="text-[11px] text-slate-500">{c.organization} · {c.email}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              {/* Projects */}
              {filteredResults.projects.length > 0 && (
                <div className="py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                    <FolderKanban className="w-3 h-3 text-slate-400" />
                    Projects ({filteredResults.projects.length})
                  </div>
                  {filteredResults.projects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelect('projects')}
                      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-left text-xs transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{p.name}</p>
                        <p className="text-[11px] text-slate-500">Status: {p.status} · Due: {p.dueDate}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              {/* Tasks */}
              {filteredResults.tasks.length > 0 && (
                <div className="py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                    <CheckSquare className="w-3 h-3 text-slate-400" />
                    Tasks ({filteredResults.tasks.length})
                  </div>
                  {filteredResults.tasks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleSelect('tasks')}
                      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-left text-xs transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{t.title}</p>
                        <p className="text-[11px] text-slate-500">Priority: {t.priority} · Status: {t.status}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              {/* Invoices */}
              {filteredResults.invoices.length > 0 && (
                <div className="py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                    <Receipt className="w-3 h-3 text-slate-400" />
                    Invoices ({filteredResults.invoices.length})
                  </div>
                  {filteredResults.invoices.map((i) => (
                    <button
                      key={i.id}
                      onClick={() => handleSelect('invoices')}
                      className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-left text-xs transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{i.invoiceNumber}</p>
                        <p className="text-[11px] text-slate-500">
                          {i.currencySymbol}{i.total.toLocaleString()} · Status: {i.status}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
