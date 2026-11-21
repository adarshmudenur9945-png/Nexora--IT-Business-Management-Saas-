import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Modal } from '../common/Modal';
import { TaskPriority, TaskStatus, ExpenseCategory, PaymentMethod, ClientStatus, ProjectStatus } from '../../types';

export const QuickAddModal: React.FC = () => {
  const {
    company,
    currentUser,
    currentRole,
    quickAddOpen,
    quickAddType,
    closeQuickAdd,
    addToast,
    triggerRefresh,
    setActiveTab,
  } = useApp();

  const clients = DatabaseService.getClients(company.id);
  const projects = DatabaseService.getProjects(company.id);
  const members = DatabaseService.getMembers(company.id);

  // Task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState(projects[0]?.id || '');
  const [taskAssigneeId, setTaskAssigneeId] = useState(currentUser.id);
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskDueDate, setTaskDueDate] = useState(
    new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );

  // Client state
  const [clientName, setClientName] = useState('');
  const [clientOrg, setClientOrg] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // Project state
  const [projectName, setProjectName] = useState('');
  const [projectClientId, setProjectClientId] = useState(clients[0]?.id || '');
  const [projectBudget, setProjectBudget] = useState(200000);
  const [projectDueDate, setProjectDueDate] = useState(
    new Date(Date.now() + 45 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );

  // Expense state
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Software Subscriptions');
  const [expAmount, setExpAmount] = useState(3500);
  const [expVendor, setExpVendor] = useState('');

  const [formError, setFormError] = useState('');

  if (!quickAddOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (quickAddType === 'task') {
      if (!taskTitle.trim() || !taskProjectId) {
        setFormError('Task title and project are required.');
        return;
      }
      DatabaseService.addTask(
        {
          id: 'tsk-' + Date.now(),
          companyId: company.id,
          projectId: taskProjectId,
          title: taskTitle.trim(),
          assigneeId: taskAssigneeId || undefined,
          priority: taskPriority,
          status: 'To Do',
          dueDate: taskDueDate,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        currentUser.name,
        currentRole
      );
      addToast(`Created task "${taskTitle}"`);
      setActiveTab('tasks');
    } else if (quickAddType === 'client') {
      if (!clientName.trim() || !clientOrg.trim() || !clientEmail.trim()) {
        setFormError('Organization, contact person, and email are required.');
        return;
      }
      const res = DatabaseService.addClient(
        {
          id: 'cli-' + Date.now(),
          companyId: company.id,
          name: clientName.trim(),
          organization: clientOrg.trim(),
          email: clientEmail.trim(),
          phone: clientPhone.trim(),
          address: '',
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        currentUser.name,
        currentRole
      );
      if (!res.success) {
        setFormError(res.error || 'Failed to add client');
        return;
      }
      addToast(`Added client ${clientOrg}`);
      setActiveTab('clients');
    } else if (quickAddType === 'project') {
      if (!projectName.trim() || !projectClientId) {
        setFormError('Project title and client are required.');
        return;
      }
      DatabaseService.addProject(
        {
          id: 'prj-' + Date.now(),
          companyId: company.id,
          clientId: projectClientId,
          name: projectName.trim(),
          description: '',
          budget: Number(projectBudget),
          startDate: new Date().toISOString().split('T')[0],
          dueDate: projectDueDate,
          managerId: currentUser.id,
          status: 'In Progress',
          progress: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        currentUser.name,
        currentRole
      );
      addToast(`Created project "${projectName}"`);
      setActiveTab('projects');
    } else if (quickAddType === 'expense') {
      if (!expTitle.trim() || !expVendor.trim() || expAmount <= 0) {
        setFormError('Title, payee/vendor, and amount > 0 are required.');
        return;
      }
      DatabaseService.addExpense(
        {
          id: 'exp-' + Date.now(),
          companyId: company.id,
          title: expTitle.trim(),
          category: expCategory,
          amount: Number(expAmount),
          expenseDate: new Date().toISOString().split('T')[0],
          vendor: expVendor.trim(),
          paymentMethod: 'Credit Card',
          createdAt: new Date().toISOString(),
        },
        currentUser.name,
        currentRole
      );
      addToast(`Recorded expense of ${company.currencySymbol}${expAmount.toLocaleString()}`);
      setActiveTab('expenses');
    } else if (quickAddType === 'invoice') {
      // Direct navigation to Invoices
      setActiveTab('invoices');
    }

    closeQuickAdd();
    triggerRefresh();
  };

  const titles: Record<string, string> = {
    task: 'Quick Add Task',
    project: 'Quick Add Project',
    client: 'Quick Add Client',
    expense: 'Quick Record Expense',
    invoice: 'Create Invoice',
  };

  return (
    <Modal
      isOpen={quickAddOpen}
      onClose={closeQuickAdd}
      title={titles[quickAddType] || 'Quick Add'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {formError}
          </div>
        )}

        {/* Task Form */}
        {quickAddType === 'task' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Implement OAuth Authentication"
                className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Project *</label>
                <select
                  required
                  value={taskProjectId}
                  onChange={(e) => setTaskProjectId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assignee</label>
                <select
                  value={taskAssigneeId}
                  onChange={(e) => setTaskAssigneeId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="">-- Unassigned --</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>
            </div>
          </>
        )}

        {/* Client Form */}
        {quickAddType === 'client' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organization *</label>
              <input
                type="text"
                required
                value={clientOrg}
                onChange={(e) => setClientOrg(e.target.value)}
                placeholder="e.g. Apex Health Systems"
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Person *</label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Meera Deshmukh"
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="contact@client.com"
                  className="w-full px-3 py-2 text-xs border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 98000 11223"
                  className="w-full px-3 py-2 text-xs border rounded-lg"
                />
              </div>
            </div>
          </>
        )}

        {/* Project Form */}
        {quickAddType === 'project' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Mobile Banking App v2"
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client *</label>
              <select
                required
                value={projectClientId}
                onChange={(e) => setProjectClientId(e.target.value)}
                className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.organization}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Budget ({company.currencySymbol})</label>
                <input
                  type="number"
                  min="0"
                  value={projectBudget}
                  onChange={(e) => setProjectBudget(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Due Date</label>
                <input
                  type="date"
                  required
                  value={projectDueDate}
                  onChange={(e) => setProjectDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>
            </div>
          </>
        )}

        {/* Expense Form */}
        {quickAddType === 'expense' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expense Title *</label>
              <input
                type="text"
                required
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="e.g. Datadog APM Subscription"
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="Software Subscriptions">Software Subscriptions</option>
                  <option value="Hosting">Hosting</option>
                  <option value="Office Rent">Office Rent</option>
                  <option value="Internet">Internet</option>
                  <option value="Salaries">Salaries</option>
                  <option value="Travel">Travel</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ({company.currencySymbol}) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono font-bold"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor / Payee *</label>
              <input
                type="text"
                required
                value={expVendor}
                onChange={(e) => setExpVendor(e.target.value)}
                placeholder="e.g. Datadog Inc."
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
            </div>
          </>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={closeQuickAdd}
            className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
          >
            Create Record
          </button>
        </div>
      </form>
    </Modal>
  );
};
