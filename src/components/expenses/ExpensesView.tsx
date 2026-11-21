import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Calendar,
  Building,
  Trash2,
  Edit2,
  AlertTriangle,
  FolderKanban,
  Tag,
  ArrowUpRight,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Expense, ExpenseCategory, PaymentMethod } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { Currency } from '../common/CurrencyFormatter';
import { exportExpensesToCsv, downloadCsvFile } from '../../lib/csvHelper';

export const ExpensesView: React.FC = () => {
  const { company, currentUser, currentRole, addToast, triggerRefresh, refreshVersion } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'this_month' | 'last_month'>('all');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [voidConfirmOpen, setVoidConfirmOpen] = useState(false);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<ExpenseCategory>('Software Subscriptions');
  const [formAmount, setFormAmount] = useState<number>(5000);
  const [formDate, setFormDate] = useState('');
  const [formVendor, setFormVendor] = useState('');
  const [formMethod, setFormMethod] = useState<PaymentMethod>('Credit Card');
  const [formProjectId, setFormProjectId] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Data
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const expenses = useMemo(() => DatabaseService.getExpenses(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p.name])), [projects]);

  const categories: ExpenseCategory[] = [
    'Salaries',
    'Office Rent',
    'Internet',
    'Software Subscriptions',
    'Hosting',
    'Travel',
    'Other',
  ];

  // Filter expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchesSearch =
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.notes && e.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat = categoryFilter === 'all' || e.category === categoryFilter;

      let matchesDate = true;
      if (dateFilter === 'this_month') {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        matchesDate = e.expenseDate >= start;
      } else if (dateFilter === 'last_month') {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
        const end = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];
        matchesDate = e.expenseDate >= start && e.expenseDate <= end;
      }

      return matchesSearch && matchesCat && matchesDate;
    });
  }, [expenses, searchQuery, categoryFilter, dateFilter]);

  const totalFilteredAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [filteredExpenses]);

  const handleExportCsv = () => {
    if (filteredExpenses.length === 0) {
      addToast('No expenses to export.', 'info');
      return;
    }
    const csvContent = exportExpensesToCsv(filteredExpenses, projects);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadCsvFile(`expenses_export_${company.id}_${dateStr}.csv`, csvContent);
    addToast(`Exported ${filteredExpenses.length} expense records to CSV`, 'success');
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setSelectedExpense(null);
    setFormTitle('');
    setFormCategory('Software Subscriptions');
    setFormAmount(5000);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormVendor('');
    setFormMethod('Credit Card');
    setFormProjectId('');
    setFormNotes('');
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (e: Expense, event?: React.MouseEvent) => {
    if (event) event.stopPropagation();
    setSelectedExpense(e);
    setFormTitle(e.title);
    setFormCategory(e.category);
    setFormAmount(e.amount);
    setFormDate(e.expenseDate);
    setFormVendor(e.vendor);
    setFormMethod(e.paymentMethod);
    setFormProjectId(e.projectId || '');
    setFormNotes(e.notes || '');
    setFormError('');
    setEditModalOpen(true);
  };

  // Save Expense
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formTitle.trim() || !formVendor.trim()) {
      setFormError('Expense title and vendor/payee are required.');
      return;
    }
    if (formAmount <= 0) {
      setFormError('Expense amount must be greater than zero.');
      return;
    }

    if (selectedExpense) {
      DatabaseService.updateExpense(
        {
          ...selectedExpense,
          title: formTitle.trim(),
          category: formCategory,
          amount: Number(formAmount),
          expenseDate: formDate,
          vendor: formVendor.trim(),
          paymentMethod: formMethod,
          projectId: formProjectId || undefined,
          notes: formNotes.trim(),
        },
        currentUser.name,
        currentRole
      );
      addToast(`Updated expense "${formTitle}"`);
    } else {
      const newExp: Expense = {
        id: 'exp-' + Date.now(),
        companyId: company.id,
        title: formTitle.trim(),
        category: formCategory,
        amount: Number(formAmount),
        expenseDate: formDate,
        vendor: formVendor.trim(),
        paymentMethod: formMethod,
        projectId: formProjectId || undefined,
        notes: formNotes.trim(),
        createdAt: new Date().toISOString(),
      };
      const res = DatabaseService.addExpense(newExp, currentUser.name, currentRole);
      if (!res.success) {
        setFormError(res.error || 'Failed to record expense');
        return;
      }
      addToast(`Recorded expense of ${company.currencySymbol}${Number(formAmount).toLocaleString()}`);
    }

    setEditModalOpen(false);
    triggerRefresh();
  };

  // Void Expense
  const handleVoidExpense = () => {
    if (!selectedExpense) return;
    DatabaseService.voidExpense(selectedExpense.id, company.id, currentUser.name, currentRole);
    addToast(`Voided expense "${selectedExpense.title}"`);
    setVoidConfirmOpen(false);
    triggerRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Expenses</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log overhead operating costs, payroll, cloud hosting, and project disbursements
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-rose-800 tracking-wider">
                Total Period Expenses
              </span>
              <p className="text-base font-mono font-bold text-rose-950">
                <Currency amount={totalFilteredAmount} />
              </p>
            </div>
          </div>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
            title="Export filtered expenses to CSV"
          >
            <Download className="w-4 h-4 text-rose-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search expenses by title or vendor..."
              className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Quick Date Range */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
            {(['all', 'this_month', 'last_month'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDateFilter(d)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap capitalize ${
                  dateFilter === d ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {d === 'all' ? 'All Dates' : d.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 text-xs">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              categoryFilter === 'all' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                categoryFilter === cat ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expenses Table */}
      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No expenses recorded"
          description={
            searchQuery
              ? `No records found matching "${searchQuery}".`
              : 'Add your operating costs, software licenses, and team salaries.'
          }
          actionLabel="Record Expense"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Expense Title</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Vendor / Payee</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Payment Method</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((exp) => {
                  const projectName = exp.projectId ? projectMap.get(exp.projectId) : undefined;

                  return (
                    <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{exp.title}</p>
                        {projectName && (
                          <p className="text-[11px] text-blue-600 truncate max-w-xs">
                            Project: {projectName}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="neutral">{exp.category}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {exp.vendor}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-600">
                        {exp.expenseDate}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {exp.paymentMethod}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-rose-600 text-sm">
                        -<Currency amount={exp.amount} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(exp)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg transition-colors"
                            title="Edit Expense"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedExpense(exp);
                              setVoidConfirmOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                            title="Void Expense (Audit trail)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={selectedExpense ? 'Edit Expense Record' : 'Record Operating Expense'}
        subtitle="Track company expenditures, subscriptions, rent, and payroll"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveExpense} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Expense Description / Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. AWS Cloud Infrastructure Renewal"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as ExpenseCategory)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount ({company.currencySymbol}) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={formAmount}
                onChange={(e) => setFormAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vendor / Payee <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formVendor}
                onChange={(e) => setFormVendor(e.target.value)}
                placeholder="e.g. Amazon Web Services, Indiranagar Estates"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date of Expense <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={formMethod}
                onChange={(e) => setFormMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="Credit Card">Credit Card</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="UPI">UPI</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Link to Project (Optional)
              </label>
              <select
                value={formProjectId}
                onChange={(e) => setFormProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- General Overhead --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Receipt details</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Invoice reference number, transaction ID, business rationale..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              {selectedExpense ? 'Save Changes' : 'Record Expense'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Void Confirmation */}
      <ConfirmDialog
        isOpen={voidConfirmOpen}
        onClose={() => setVoidConfirmOpen(false)}
        onConfirm={handleVoidExpense}
        title="Void Expense Record"
        message={`Are you sure you want to void the expense "${selectedExpense?.title}" (${company.currencySymbol}${selectedExpense?.amount.toLocaleString()})? It will be archived and removed from financial totals.`}
        confirmLabel="Void Expense"
        isDestructive
      />
    </div>
  );
};
