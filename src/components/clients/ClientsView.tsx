import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Mail,
  Phone,
  Building,
  MoreVertical,
  Archive,
  Edit2,
  FolderKanban,
  Receipt,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Client, ClientStatus } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { Currency } from '../common/CurrencyFormatter';

export const ClientsView: React.FC = () => {
  const { company, currentUser, currentRole, addToast, triggerRefresh, refreshVersion, setActiveTab } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientStatus>('all');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formStatus, setFormStatus] = useState<ClientStatus>('active');
  const [formError, setFormError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const clients = useMemo(() => DatabaseService.getClients(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allProjects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allInvoices = useMemo(() => DatabaseService.getInvoices(company.id), [company.id, refreshVersion]);

  // Filter clients
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery);

      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, searchQuery, statusFilter]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setSelectedClient(null);
    setFormName('');
    setFormOrg('');
    setFormEmail('');
    setFormPhone('');
    setFormAddress('');
    setFormNotes('');
    setFormStatus('active');
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (client: Client, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedClient(client);
    setFormName(client.name);
    setFormOrg(client.organization);
    setFormEmail(client.email);
    setFormPhone(client.phone);
    setFormAddress(client.address);
    setFormNotes(client.notes || '');
    setFormStatus(client.status);
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Detail Modal
  const handleOpenDetail = (client: Client) => {
    setSelectedClient(client);
    setDetailModalOpen(true);
  };

  // Save Client Form
  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim() || !formOrg.trim() || !formEmail.trim()) {
      setFormError('Client contact name, organization, and email are required.');
      return;
    }

    if (selectedClient) {
      // Edit
      DatabaseService.updateClient(
        {
          ...selectedClient,
          name: formName.trim(),
          organization: formOrg.trim(),
          email: formEmail.trim(),
          phone: formPhone.trim(),
          address: formAddress.trim(),
          notes: formNotes.trim(),
          status: formStatus,
        },
        currentUser.name,
        currentRole
      );
      addToast(`Updated client ${formOrg}`);
    } else {
      // Create
      const newClient: Client = {
        id: 'cli-' + Date.now(),
        companyId: company.id,
        name: formName.trim(),
        organization: formOrg.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        address: formAddress.trim(),
        notes: formNotes.trim(),
        status: formStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const res = DatabaseService.addClient(newClient, currentUser.name, currentRole);
      if (!res.success) {
        setFormError(res.error || 'Failed to add client');
        return;
      }
      addToast(`Added new client ${formOrg}`);
    }

    setEditModalOpen(false);
    triggerRefresh();
  };

  // Archive Client
  const handleArchive = () => {
    if (!selectedClient) return;
    DatabaseService.archiveClient(selectedClient.id, company.id, currentUser.name, currentRole);
    addToast(
      selectedClient.status === 'archived'
        ? `Restored client ${selectedClient.organization}`
        : `Archived client ${selectedClient.organization}`
    );
    setArchiveConfirmOpen(false);
    triggerRefresh();
  };

  // Client Details helper: Linked projects & invoices
  const clientProjects = useMemo(() => {
    if (!selectedClient) return [];
    return allProjects.filter((p) => p.clientId === selectedClient.id);
  }, [allProjects, selectedClient]);

  const clientInvoices = useMemo(() => {
    if (!selectedClient) return [];
    return allInvoices.filter((i) => i.clientId === selectedClient.id);
  }, [allInvoices, selectedClient]);

  const canManageClients = currentRole === 'owner' || currentRole === 'project_manager';

  return (
    <div className="space-y-6">
      {/* Top Header / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Clients</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage organization accounts, contact details, linked projects, and billing
          </p>
        </div>

        {canManageClients && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, organization, email..."
            className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {(['all', 'active', 'inactive', 'archived'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap capitalize ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Clients Table */}
      {filteredClients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients found"
          description={
            searchQuery
              ? `No client records matched "${searchQuery}". Try clearing search.`
              : 'Add your first agency client to begin linking projects and issuing invoices.'
          }
          actionLabel={canManageClients ? 'Add First Client' : undefined}
          onAction={canManageClients ? handleOpenAdd : undefined}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Organization & Contact</th>
                  <th className="px-5 py-3.5">Contact Details</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Projects</th>
                  <th className="px-5 py-3.5">Invoices</th>
                  {canManageClients && <th className="px-5 py-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => {
                  const prjCount = allProjects.filter((p) => p.clientId === client.id).length;
                  const invCount = allInvoices.filter((i) => i.clientId === client.id).length;

                  return (
                    <tr
                      key={client.id}
                      onClick={() => handleOpenDetail(client)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-bold flex items-center justify-center shrink-0 border border-blue-100">
                            {client.organization.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 hover:text-blue-600 transition-colors">
                              {client.organization}
                            </p>
                            <p className="text-[11px] text-slate-500">{client.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{client.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{client.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            client.status === 'active'
                              ? 'success'
                              : client.status === 'inactive'
                              ? 'warning'
                              : 'neutral'
                          }
                        >
                          {client.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-700">
                        {prjCount} {prjCount === 1 ? 'project' : 'projects'}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-700">
                        {invCount} {invCount === 1 ? 'invoice' : 'invoices'}
                      </td>
                      {canManageClients && (
                        <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={(e) => handleOpenEdit(client, e)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Edit Client"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedClient(client);
                                setArchiveConfirmOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title={client.status === 'archived' ? 'Restore Client' : 'Archive Client'}
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Client Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={selectedClient ? 'Edit Client Profile' : 'Add New Client'}
        subtitle="Manage client organization, contact person, and billing address"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveClient} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization / Company <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formOrg}
                onChange={(e) => setFormOrg(e.target.value)}
                placeholder="e.g. Zenith Retail Pvt Ltd"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Contact Person <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Sameer Verma"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="client@company.com"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="+91 98200 44556"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Office / Billing Address
            </label>
            <input
              type="text"
              value={formAddress}
              onChange={(e) => setFormAddress(e.target.value)}
              placeholder="e.g. Bandra-Kurla Complex, Mumbai, Maharashtra 400051"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as ClientStatus)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Brief</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Key project requirements, stakeholder background, or billing preferences..."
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
              {selectedClient ? 'Save Changes' : 'Create Client'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Client Detail View Modal */}
      {selectedClient && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={selectedClient.organization}
          subtitle={`Primary contact: ${selectedClient.name}`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            {/* Contact info cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Email</span>
                <p className="text-xs font-medium text-slate-800 break-all">{selectedClient.email}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Phone</span>
                <p className="text-xs font-medium text-slate-800">{selectedClient.phone || '—'}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Status</span>
                <div className="mt-0.5">
                  <Badge variant={selectedClient.status === 'active' ? 'success' : 'neutral'}>
                    {selectedClient.status}
                  </Badge>
                </div>
              </div>
              <div className="sm:col-span-3 pt-2 border-t border-slate-200/60">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Address</span>
                <p className="text-xs text-slate-700">{selectedClient.address || '—'}</p>
              </div>
              {selectedClient.notes && (
                <div className="sm:col-span-3 pt-2 border-t border-slate-200/60">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Internal Notes</span>
                  <p className="text-xs text-slate-600 italic mt-0.5">{selectedClient.notes}</p>
                </div>
              )}
            </div>

            {/* Linked Projects */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FolderKanban className="w-3.5 h-3.5 text-blue-600" />
                  Linked Projects ({clientProjects.length})
                </h4>
              </div>
              {clientProjects.length === 0 ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg text-center">
                  No projects linked to this client yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {clientProjects.map((p) => (
                    <div key={p.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                      <div>
                        <p className="font-semibold text-slate-800">{p.name}</p>
                        <p className="text-[11px] text-slate-500">
                          Due: {p.dueDate} · Progress: {p.progress}%
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={p.status === 'Completed' ? 'success' : p.status === 'In Progress' ? 'info' : 'warning'}>
                          {p.status}
                        </Badge>
                        <span className="font-mono font-medium text-slate-700">
                          <Currency amount={p.budget} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Linked Invoices */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-amber-600" />
                  Linked Invoices ({clientInvoices.length})
                </h4>
              </div>
              {clientInvoices.length === 0 ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg text-center">
                  No invoices issued to this client yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {clientInvoices.map((inv) => (
                    <div key={inv.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                      <div>
                        <p className="font-semibold text-slate-800">{inv.invoiceNumber}</p>
                        <p className="text-[11px] text-slate-500">Due: {inv.dueDate}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={inv.status === 'Paid' ? 'success' : inv.status === 'Overdue' ? 'danger' : 'warning'}>
                          {inv.status}
                        </Badge>
                        <span className="font-mono font-bold text-slate-900">
                          <Currency amount={inv.total} currencySymbol={inv.currencySymbol} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Archive Confirmation Dialog */}
      <ConfirmDialog
        isOpen={archiveConfirmOpen}
        onClose={() => setArchiveConfirmOpen(false)}
        onConfirm={handleArchive}
        title={selectedClient?.status === 'archived' ? 'Restore Client' : 'Archive Client'}
        message={`Are you sure you want to ${
          selectedClient?.status === 'archived' ? 'restore' : 'archive'
        } "${selectedClient?.organization}"? Historical projects and invoices will remain intact.`}
        confirmLabel={selectedClient?.status === 'archived' ? 'Restore' : 'Archive'}
        isDestructive={selectedClient?.status !== 'archived'}
      />
    </div>
  );
};
