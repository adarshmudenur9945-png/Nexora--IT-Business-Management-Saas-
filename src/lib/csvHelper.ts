import { 
  Invoice, 
  Payment, 
  Expense, 
  Client, 
  Project 
} from '../types';

/**
 * Escape a cell value according to RFC 4180:
 * Enclose in double quotes if it contains comma, newline, carriage return, or double quote.
 * Escape internal quotes by doubling them ("").
 */
export function escapeCsvCell(value: any): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('\n') || str.includes('\r') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Triggers a browser download of generated CSV content
 */
export function downloadCsvFile(filename: string, content: string) {
  // Add UTF-8 BOM so Excel and spreadsheet apps open Unicode/INR symbols cleanly
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==========================================
// CSV EXPORT GENERATORS
// ==========================================

/**
 * Generate CSV string from Invoices list
 */
export function exportInvoicesToCsv(
  invoices: Invoice[],
  clients: Client[],
  projects: Project[],
  payments: Payment[] = []
): string {
  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  // Calculate payments per invoice
  const paidMap = new Map<string, number>();
  for (const pay of payments) {
    paidMap.set(pay.invoiceId, (paidMap.get(pay.invoiceId) || 0) + pay.amount);
  }

  const headers = [
    'Invoice Number',
    'Client Name',
    'Client Organization',
    'Client Email',
    'Client Phone',
    'Project Name',
    'Issue Date',
    'Due Date',
    'Status',
    'Currency',
    'Subtotal',
    'Discount %',
    'Discount Amount',
    'Tax % (GST)',
    'Tax Amount',
    'Total Amount',
    'Paid Amount',
    'Outstanding Balance',
    'Line Items Summary',
    'Notes',
    'Created At',
  ];

  const rows: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const inv of invoices) {
    const client = clientMap.get(inv.clientId);
    const project = inv.projectId ? projectMap.get(inv.projectId) : undefined;
    const paidAmount = paidMap.get(inv.id) || 0;
    const outstandingBalance = Math.max(0, inv.total - paidAmount);

    const itemsSummary = inv.items
      .map((it) => `${it.quantity}x ${it.description} (${inv.currencySymbol}${it.lineTotal.toLocaleString()})`)
      .join('; ');

    const rowData = [
      inv.invoiceNumber,
      client?.name || '',
      client?.organization || 'Unknown Client',
      client?.email || '',
      client?.phone || '',
      project?.name || '',
      inv.issueDate,
      inv.dueDate,
      inv.status,
      inv.currency || 'INR',
      inv.subtotal,
      inv.discountPercentage,
      inv.discountAmount,
      inv.taxPercentage,
      inv.taxAmount,
      inv.total,
      paidAmount,
      outstandingBalance,
      itemsSummary,
      inv.notes || '',
      inv.createdAt,
    ];

    rows.push(rowData.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Generate CSV string from Payments list
 */
export function exportPaymentsToCsv(
  payments: Payment[],
  invoices: Invoice[],
  clients: Client[]
): string {
  const invoiceMap = new Map(invoices.map((i) => [i.id, i]));
  const clientMap = new Map(clients.map((c) => [c.id, c]));

  const headers = [
    'Payment ID',
    'Payment Date',
    'Invoice Number',
    'Client Organization',
    'Client Email',
    'Amount',
    'Currency',
    'Payment Method',
    'Transaction Reference / UTR',
    'Notes',
    'Invoice Total',
    'Recorded At',
  ];

  const rows: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const p of payments) {
    const inv = invoiceMap.get(p.invoiceId);
    const client = inv ? clientMap.get(inv.clientId) : undefined;

    const rowData = [
      p.id,
      p.paymentDate,
      inv?.invoiceNumber || p.invoiceId,
      client?.organization || 'Unknown Client',
      client?.email || '',
      p.amount,
      inv?.currency || 'INR',
      p.method,
      p.reference || '',
      p.notes || '',
      inv?.total || '',
      p.createdAt,
    ];

    rows.push(rowData.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Generate CSV string from Expenses list
 */
export function exportExpensesToCsv(
  expenses: Expense[],
  projects: Project[]
): string {
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const headers = [
    'Expense ID',
    'Expense Date',
    'Expense Title',
    'Category',
    'Amount',
    'Currency',
    'Vendor / Payee',
    'Payment Method',
    'Associated Project',
    'Status',
    'Notes',
    'Recorded At',
  ];

  const rows: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const e of expenses) {
    const project = e.projectId ? projectMap.get(e.projectId) : undefined;

    const rowData = [
      e.id,
      e.expenseDate,
      e.title,
      e.category,
      e.amount,
      'INR',
      e.vendor,
      e.paymentMethod,
      project?.name || '',
      e.isVoided ? 'Voided' : 'Active',
      e.notes || '',
      e.createdAt,
    ];

    rows.push(rowData.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}
