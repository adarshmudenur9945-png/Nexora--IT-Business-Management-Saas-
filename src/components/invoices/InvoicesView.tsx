import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Trash2,
  Edit2,
  Wallet,
  Printer,
  Eye,
  Building,
  ArrowRight,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Invoice, InvoiceItem, InvoiceStatus, PaymentMethod } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';
import { Currency } from '../common/CurrencyFormatter';
import { exportInvoicesToCsv, downloadCsvFile } from '../../lib/csvHelper';

export const InvoicesView: React.FC = () => {
  const {
    company,
    currentUser,
    currentRole,
    addToast,
    triggerRefresh,
    refreshVersion,
    activeFilter,
    clearActiveFilter,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(activeFilter?.status || 'all');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [recordPaymentModalOpen, setRecordPaymentModalOpen] = useState(false);

  // Invoice Form State
  const [formClientId, setFormClientId] = useState('');
  const [formProjectId, setFormProjectId] = useState('');
  const [formInvoiceNumber, setFormInvoiceNumber] = useState('');
  const [formIssueDate, setFormIssueDate] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formStatus, setFormStatus] = useState<InvoiceStatus>('Sent');
  const [formNotes, setFormNotes] = useState('');
  const [formDiscountPct, setFormDiscountPct] = useState<number>(0);
  const [formTaxPct, setFormTaxPct] = useState<number>(18); // Default 18% GST

  // Line items
  const [formItems, setFormItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'Sprint 1 Development & Milestone Delivery', quantity: 1, unitPrice: 150000, lineTotal: 150000 },
  ]);
  const [formError, setFormError] = useState('');

  // Payment Recording Form State
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentError, setPaymentError] = useState('');

  // Data
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const invoices = useMemo(() => DatabaseService.getInvoices(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const clients = useMemo(() => DatabaseService.getClients(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const payments = useMemo(() => DatabaseService.getPayments(company.id), [company.id, refreshVersion]);

  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c.organization])), [clients]);
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p.name])), [projects]);

  // Filter invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const clientName = clientMap.get(inv.clientId) || '';
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clientName.toLowerCase().includes(searchQuery.toLowerCase());

      const fin = DatabaseService.getInvoiceFinancials(inv, company.id);

      let matchesStatus = true;
      if (statusFilter === 'unpaid') {
        matchesStatus = fin.outstandingBalance > 0;
      } else if (statusFilter === 'overdue') {
        matchesStatus = fin.status === 'Overdue';
      } else if (statusFilter !== 'all') {
        matchesStatus = fin.status === statusFilter;
      }

      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, statusFilter, clientMap, company.id]);

  const handleExportCsv = () => {
    if (filteredInvoices.length === 0) {
      addToast('No invoices to export.', 'info');
      return;
    }
    const csvContent = exportInvoicesToCsv(filteredInvoices, clients, projects, payments);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadCsvFile(`invoices_export_${company.id}_${dateStr}.csv`, csvContent);
    addToast(`Exported ${filteredInvoices.length} invoices to CSV`, 'success');
  };

  // Open Create Invoice Modal
  const handleOpenCreate = () => {
    setSelectedInvoice(null);
    setFormClientId(clients[0]?.id || '');
    setFormProjectId('');
    const count = invoices.length + 1;
    const invNum = `INV-2026-${count.toString().padStart(3, '0')}`;
    setFormInvoiceNumber(invNum);
    const today = new Date().toISOString().split('T')[0];
    const due = new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString().split('T')[0];
    setFormIssueDate(today);
    setFormDueDate(due);
    setFormStatus('Sent');
    setFormNotes('Net 15 days payment terms. Please transfer via NEFT/RTGS to company bank account.');
    setFormDiscountPct(0);
    setFormTaxPct(18);
    setFormItems([
      { id: '1', description: 'Web Platform Engineering - Milestone 1', quantity: 1, unitPrice: 150000, lineTotal: 150000 },
    ]);
    setFormError('');
    setCreateModalOpen(true);
  };

  // Line item handlers
  const handleAddItem = () => {
    setFormItems((prev) => [
      ...prev,
      { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0, lineTotal: 0 },
    ]);
  };

  const handleUpdateItem = (id: string, field: 'description' | 'quantity' | 'unitPrice', val: any) => {
    setFormItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: val };
        if (field === 'quantity' || field === 'unitPrice') {
          const qty = Number(field === 'quantity' ? val : updated.quantity) || 0;
          const price = Number(field === 'unitPrice' ? val : updated.unitPrice) || 0;
          updated.lineTotal = qty * price;
        }
        return updated;
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    if (formItems.length === 1) return;
    setFormItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Calculated Totals
  const calculatedSubtotal = useMemo(() => {
    return formItems.reduce((sum, item) => sum + item.lineTotal, 0);
  }, [formItems]);

  const calculatedDiscount = useMemo(() => {
    return Math.round((calculatedSubtotal * (formDiscountPct || 0)) / 100);
  }, [calculatedSubtotal, formDiscountPct]);

  const afterDiscount = calculatedSubtotal - calculatedDiscount;

  const calculatedTax = useMemo(() => {
    return Math.round((afterDiscount * (formTaxPct || 0)) / 100);
  }, [afterDiscount, formTaxPct]);

  const calculatedTotal = afterDiscount + calculatedTax;

  // Save Invoice
  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formClientId) {
      setFormError('Please select a client.');
      return;
    }
    if (!formInvoiceNumber.trim()) {
      setFormError('Invoice number is required.');
      return;
    }
    if (formItems.some((i) => !i.description.trim() || i.quantity <= 0 || i.unitPrice < 0)) {
      setFormError('All line items must have a valid description, quantity > 0, and unit price >= 0.');
      return;
    }

    const newInvoice: Invoice = {
      id: selectedInvoice ? selectedInvoice.id : 'inv-' + Date.now(),
      companyId: company.id,
      clientId: formClientId,
      projectId: formProjectId || undefined,
      invoiceNumber: formInvoiceNumber.trim(),
      issueDate: formIssueDate,
      dueDate: formDueDate,
      currency: company.currency,
      currencySymbol: company.currencySymbol,
      items: formItems,
      subtotal: calculatedSubtotal,
      discountPercentage: formDiscountPct,
      discountAmount: calculatedDiscount,
      taxPercentage: formTaxPct,
      taxAmount: calculatedTax,
      total: calculatedTotal,
      status: formStatus,
      notes: formNotes.trim(),
      createdAt: selectedInvoice ? selectedInvoice.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (selectedInvoice) {
      DatabaseService.updateInvoice(newInvoice, currentUser.name, currentRole);
      addToast(`Updated invoice ${newInvoice.invoiceNumber}`);
    } else {
      DatabaseService.addInvoice(newInvoice, currentUser.name, currentRole);
      addToast(`Created invoice ${newInvoice.invoiceNumber}`);
    }

    setCreateModalOpen(false);
    triggerRefresh();
  };

  // Open Record Payment Modal
  const handleOpenRecordPayment = (inv: Invoice, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedInvoice(inv);
    const fin = DatabaseService.getInvoiceFinancials(inv, company.id);
    setPaymentAmount(fin.outstandingBalance);
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('Bank Transfer');
    setPaymentReference('NEFT-' + Math.random().toString(36).substring(2, 8).toUpperCase());
    setPaymentNotes('');
    setPaymentError('');
    setRecordPaymentModalOpen(true);
  };

  // Submit Payment
  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setPaymentError('');

    const res = DatabaseService.recordPayment(
      {
        id: 'pay-' + Date.now(),
        companyId: company.id,
        invoiceId: selectedInvoice.id,
        amount: Number(paymentAmount),
        paymentDate,
        method: paymentMethod,
        reference: paymentReference.trim(),
        notes: paymentNotes.trim(),
        createdAt: new Date().toISOString(),
      },
      currentUser.name,
      currentRole
    );

    if (!res.success) {
      setPaymentError(res.error || 'Failed to record payment');
      return;
    }

    addToast(`Recorded payment of ${selectedInvoice.currencySymbol}${Number(paymentAmount).toLocaleString()}`);
    setRecordPaymentModalOpen(false);
    triggerRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Invoices</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Issue milestone billings, track outstanding balances, and record verified customer payments
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
            title="Export filtered invoices to CSV"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by invoice number, client..."
            className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {['all', 'unpaid', 'overdue', 'Paid', 'Partially Paid', 'Sent', 'Draft'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                if (activeFilter) clearActiveFilter();
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap capitalize ${
                statusFilter === st
                  ? st === 'overdue'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st === 'unpaid' ? '⏳ Unpaid' : st === 'overdue' ? '⚠️ Overdue' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Table */}
      {filteredInvoices.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No invoices found"
          description={
            searchQuery
              ? `No invoices matched "${searchQuery}".`
              : 'Create your first invoice to bill clients for project milestones.'
          }
          actionLabel="Create Invoice"
          onAction={handleOpenCreate}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Invoice #</th>
                  <th className="px-5 py-3.5">Client & Project</th>
                  <th className="px-5 py-3.5">Issue / Due Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Total Billed</th>
                  <th className="px-5 py-3.5 text-right">Paid</th>
                  <th className="px-5 py-3.5 text-right">Balance</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => {
                  const fin = DatabaseService.getInvoiceFinancials(inv, company.id);
                  const clientName = clientMap.get(inv.clientId) || 'Client';
                  const projectName = inv.projectId ? projectMap.get(inv.projectId) : undefined;

                  return (
                    <tr
                      key={inv.id}
                      onClick={() => {
                        setSelectedInvoice(inv);
                        setDetailModalOpen(true);
                      }}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{clientName}</p>
                        {projectName && (
                          <p className="text-[11px] text-slate-500 truncate max-w-xs">{projectName}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-600">
                        <div>{inv.issueDate}</div>
                        <div className={`text-[11px] ${fin.status === 'Overdue' ? 'text-rose-600 font-bold' : 'text-slate-400'}`}>
                          Due: {inv.dueDate}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            fin.status === 'Paid'
                              ? 'success'
                              : fin.status === 'Partially Paid'
                              ? 'info'
                              : fin.status === 'Overdue'
                              ? 'danger'
                              : fin.status === 'Sent'
                              ? 'warning'
                              : 'neutral'
                          }
                        >
                          {fin.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-slate-900">
                        <Currency amount={fin.total} currencySymbol={inv.currencySymbol} />
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-emerald-700">
                        <Currency amount={fin.paidAmount} currencySymbol={inv.currencySymbol} />
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold">
                        <span className={fin.outstandingBalance > 0 ? 'text-amber-600' : 'text-slate-400'}>
                          <Currency amount={fin.outstandingBalance} currencySymbol={inv.currencySymbol} />
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {fin.outstandingBalance > 0 && (
                            <button
                              onClick={(e) => handleOpenRecordPayment(inv, e)}
                              className="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
                              title="Record received payment"
                            >
                              Record Pay
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedInvoice(inv);
                              setDetailModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg"
                            title="View Invoice"
                          >
                            <Eye className="w-3.5 h-3.5" />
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

      {/* Create / Edit Invoice Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title={selectedInvoice ? 'Edit Invoice' : 'Create New Client Invoice'}
        subtitle="Itemized billing with automated GST, discount, and balance calculation"
        maxWidth="3xl"
      >
        <form onSubmit={handleSaveInvoice} className="space-y-5">
          {formError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Organization <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formClientId}
                onChange={(e) => setFormClientId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.organization} ({c.name})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associated Project (Optional)
              </label>
              <select
                value={formProjectId}
                onChange={(e) => setFormProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- No project link --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formInvoiceNumber}
                onChange={(e) => setFormInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Date</label>
              <input
                type="date"
                required
                value={formIssueDate}
                onChange={(e) => setFormIssueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as InvoiceStatus)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          {/* Line items section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Line Items
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2">
              {formItems.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="flex-1">
                    <input
                      type="text"
                      required
                      placeholder="Item description / milestone"
                      value={item.description}
                      onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="w-20">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => handleUpdateItem(item.id, 'quantity', Number(e.target.value))}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded text-center font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      min="0"
                      step="100"
                      placeholder="Unit Price"
                      value={item.unitPrice}
                      onChange={(e) => handleUpdateItem(item.id, 'unitPrice', Number(e.target.value))}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded text-right font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="w-28 text-right font-mono font-semibold text-xs text-slate-800 pr-1">
                    <Currency amount={item.lineTotal} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={formItems.length === 1}
                    className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Calculations Summary Box */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col items-end space-y-2 text-xs">
            <div className="flex justify-between w-64 text-slate-600">
              <span>Subtotal:</span>
              <span className="font-mono font-medium">
                <Currency amount={calculatedSubtotal} />
              </span>
            </div>

            <div className="flex items-center justify-between w-64 text-slate-600">
              <span className="flex items-center gap-1">
                Discount (%):
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formDiscountPct}
                  onChange={(e) => setFormDiscountPct(Number(e.target.value))}
                  className="w-12 px-1 py-0.5 text-xs border rounded text-center bg-white font-mono"
                />
              </span>
              <span className="font-mono text-rose-600">
                -<Currency amount={calculatedDiscount} />
              </span>
            </div>

            <div className="flex items-center justify-between w-64 text-slate-600">
              <span className="flex items-center gap-1">
                GST / Tax (%):
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={formTaxPct}
                  onChange={(e) => setFormTaxPct(Number(e.target.value))}
                  className="w-12 px-1 py-0.5 text-xs border rounded text-center bg-white font-mono"
                />
              </span>
              <span className="font-mono">
                +<Currency amount={calculatedTax} />
              </span>
            </div>

            <div className="flex justify-between w-64 pt-2 border-t border-slate-200 font-bold text-sm text-slate-900">
              <span>Total Invoice Amount:</span>
              <span className="font-mono text-blue-600">
                <Currency amount={calculatedTotal} />
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Terms & Bank Details
            </label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Save Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Invoice Details / Printable View Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Invoice ${selectedInvoice.invoiceNumber}`}
          subtitle={`Status: ${selectedInvoice.status}`}
          maxWidth="3xl"
        >
          <div className="space-y-6 print:m-0">
            {/* Invoice Print Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 p-5 bg-slate-900 text-white rounded-xl">
              <div>
                <h3 className="text-xl font-bold tracking-tight">NEXORA</h3>
                <p className="text-xs text-slate-300 font-medium mt-0.5">{company.name}</p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-xs">{company.address}</p>
                {company.taxNumber && (
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    GSTIN: {company.taxNumber}
                  </p>
                )}
              </div>
              <div className="sm:text-right">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400 block">
                  TAX INVOICE
                </span>
                <p className="text-base font-mono font-bold mt-1">{selectedInvoice.invoiceNumber}</p>
                <p className="text-xs text-slate-300 mt-1 font-mono">Date: {selectedInvoice.issueDate}</p>
                <p className="text-xs text-slate-300 font-mono">Due: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            {/* Bill To */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Billed To
                </span>
                <p className="font-bold text-sm text-slate-900 mt-1">
                  {clientMap.get(selectedInvoice.clientId)}
                </p>
                {selectedInvoice.projectId && (
                  <p className="text-slate-600 mt-1">
                    Project: <span className="font-medium">{projectMap.get(selectedInvoice.projectId)}</span>
                  </p>
                )}
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                    Settlement Status
                  </span>
                  <div className="mt-1">
                    <Badge variant={selectedInvoice.status === 'Paid' ? 'success' : 'warning'}>
                      {selectedInvoice.status}
                    </Badge>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200/60 font-mono text-xs flex justify-between">
                  <span className="text-slate-500">Total Billed:</span>
                  <span className="font-bold text-slate-900">
                    <Currency amount={selectedInvoice.total} currencySymbol={selectedInvoice.currencySymbol} />
                  </span>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Item Description</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Unit Price</th>
                    <th className="px-4 py-2.5 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedInvoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-slate-800">{item.description}</td>
                      <td className="px-4 py-3 text-center font-mono text-slate-600">{item.quantity}</td>
                      <td className="px-4 py-3 text-right font-mono text-slate-600">
                        <Currency amount={item.unitPrice} currencySymbol={selectedInvoice.currencySymbol} />
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                        <Currency amount={item.lineTotal} currencySymbol={selectedInvoice.currencySymbol} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Calculations Breakdown */}
            <div className="flex justify-end text-xs">
              <div className="w-64 space-y-1.5 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-mono">
                    <Currency amount={selectedInvoice.subtotal} currencySymbol={selectedInvoice.currencySymbol} />
                  </span>
                </div>
                {selectedInvoice.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount ({selectedInvoice.discountPercentage}%):</span>
                    <span className="font-mono">
                      -<Currency amount={selectedInvoice.discountAmount} currencySymbol={selectedInvoice.currencySymbol} />
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({selectedInvoice.taxPercentage}%):</span>
                  <span className="font-mono">
                    +<Currency amount={selectedInvoice.taxAmount} currencySymbol={selectedInvoice.currencySymbol} />
                  </span>
                </div>
                <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                  <span>Grand Total:</span>
                  <span className="font-mono text-blue-600">
                    <Currency amount={selectedInvoice.total} currencySymbol={selectedInvoice.currencySymbol} />
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {selectedInvoice.notes && (
              <div className="text-xs p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800 block mb-0.5">Notes & Terms:</span>
                {selectedInvoice.notes}
              </div>
            )}

            {/* Actions footer */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenRecordPayment(selectedInvoice)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>Record Payment</span>
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Record Payment Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={recordPaymentModalOpen}
          onClose={() => setRecordPaymentModalOpen(false)}
          title={`Record Payment for ${selectedInvoice.invoiceNumber}`}
          subtitle={`Client: ${clientMap.get(selectedInvoice.clientId)}`}
          maxWidth="md"
        >
          <form onSubmit={handleSubmitPayment} className="space-y-4">
            {paymentError && (
              <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                {paymentError}
              </div>
            )}

            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Invoice Total:</span>
                <span className="font-mono font-semibold">
                  <Currency amount={selectedInvoice.total} currencySymbol={selectedInvoice.currencySymbol} />
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Outstanding Balance:</span>
                <span className="font-mono font-bold text-blue-700">
                  <Currency
                    amount={DatabaseService.getInvoiceFinancials(selectedInvoice, company.id).outstandingBalance}
                    currencySymbol={selectedInvoice.currencySymbol}
                  />
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Amount Received ({selectedInvoice.currencySymbol}) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="UPI">UPI</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction Reference / UTR Number
              </label>
              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="e.g. NEFT-HDFC-9923847291"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Remarks</label>
              <textarea
                rows={2}
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="Bank receipt verified, milestone completed..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRecordPaymentModalOpen(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
              >
                Confirm Payment Record
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
