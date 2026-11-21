import React, { useState, useMemo } from 'react';
import {
  Wallet,
  Search,
  Filter,
  Calendar,
  CreditCard,
  Building,
  Receipt,
  Trash2,
  ArrowDownLeft,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Payment, PaymentMethod } from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { Currency } from '../common/CurrencyFormatter';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { exportPaymentsToCsv, downloadCsvFile } from '../../lib/csvHelper';

export const PaymentsView: React.FC = () => {
  const { company, currentUser, currentRole, addToast, triggerRefresh, refreshVersion, setActiveTab } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const payments = useMemo(() => DatabaseService.getPayments(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const invoices = useMemo(() => DatabaseService.getInvoices(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const clients = useMemo(() => DatabaseService.getClients(company.id), [company.id, refreshVersion]);

  const invoiceMap = useMemo(() => new Map(invoices.map((i) => [i.id, i])), [invoices]);
  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c.organization])), [clients]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const inv = invoiceMap.get(p.invoiceId);
      const invNum = inv?.invoiceNumber || '';
      const clientName = inv ? clientMap.get(inv.clientId) || '' : '';

      const matchesSearch =
        (p.reference || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        invNum.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clientName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesMethod = methodFilter === 'all' || p.method === methodFilter;
      return matchesSearch && matchesMethod;
    });
  }, [payments, searchQuery, methodFilter, invoiceMap, clientMap]);

  const totalCollected = useMemo(() => {
    return filteredPayments.reduce((sum, p) => sum + p.amount, 0);
  }, [filteredPayments]);

  const handleExportCsv = () => {
    if (filteredPayments.length === 0) {
      addToast('No payments to export.', 'info');
      return;
    }
    const csvContent = exportPaymentsToCsv(filteredPayments, invoices, clients);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadCsvFile(`payments_export_${company.id}_${dateStr}.csv`, csvContent);
    addToast(`Exported ${filteredPayments.length} payment records to CSV`, 'success');
  };

  const handleDeletePayment = () => {
    if (!selectedPayment) return;
    DatabaseService.deletePayment(selectedPayment.id, company.id);
    addToast('Payment record removed and invoice balance updated');
    setDeleteConfirmOpen(false);
    triggerRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Payments Ledger</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit trail of verified client funds received into company accounts
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
            title="Export payments ledger to CSV"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-lg">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                Total Funds Collected
              </span>
              <p className="text-base font-mono font-bold text-emerald-950">
                <Currency amount={totalCollected} />
              </p>
            </div>
          </div>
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
            placeholder="Search by UTR reference, invoice, client..."
            className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {(['all', 'Bank Transfer', 'UPI', 'Credit Card', 'Cash'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m as any)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                methodFilter === m
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {m === 'all' ? 'All Methods' : m}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      {filteredPayments.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No payment records found"
          description={
            searchQuery
              ? `No records matching "${searchQuery}".`
              : 'Payments will appear here when recorded against issued client invoices.'
          }
          actionLabel="View Invoices"
          onAction={() => setActiveTab('invoices')}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Payment Date</th>
                  <th className="px-5 py-3.5">Invoice & Client</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Reference / UTR</th>
                  <th className="px-5 py-3.5 text-right">Amount Received</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((p) => {
                  const inv = invoiceMap.get(p.invoiceId);
                  const clientName = inv ? clientMap.get(inv.clientId) || 'Client' : 'Client';

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-slate-700">
                        {p.paymentDate}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{clientName}</p>
                        <p className="text-[11px] font-mono text-blue-600">
                          {inv?.invoiceNumber || p.invoiceId}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="neutral">{p.method}</Badge>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-600 text-[11px]">
                        {p.reference || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-700 text-sm">
                        +<Currency amount={p.amount} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => {
                            setSelectedPayment(p);
                            setDeleteConfirmOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                          title="Remove payment record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeletePayment}
        title="Remove Payment Record"
        message="Are you sure you want to delete this recorded payment? The invoice outstanding balance and status will be recalculated automatically."
        confirmLabel="Delete Payment"
        isDestructive
      />
    </div>
  );
};
