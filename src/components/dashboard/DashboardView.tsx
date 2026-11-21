import React, { useState, useMemo } from 'react';
import {
  Users,
  FolderKanban,
  CheckSquare,
  AlertTriangle,
  Receipt,
  Wallet,
  Clock,
  CreditCard,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Currency } from '../common/CurrencyFormatter';
import { Badge } from '../common/Badge';

type DateFilterOption = 'all' | 'this_month' | 'last_month' | 'this_quarter' | 'this_year';

export const DashboardView: React.FC = () => {
  const { company, currentUser, currentRole, setActiveTab, openQuickAdd, refreshVersion } = useApp();
  const [dateFilter, setDateFilter] = useState<DateFilterOption>('all');

  // Compute date range
  const dateRange = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    if (dateFilter === 'this_month') {
      const start = new Date(year, month, 1).toISOString().split('T')[0];
      const end = new Date(year, month + 1, 0).toISOString().split('T')[0];
      return { start, end };
    }
    if (dateFilter === 'last_month') {
      const start = new Date(year, month - 1, 1).toISOString().split('T')[0];
      const end = new Date(year, month, 0).toISOString().split('T')[0];
      return { start, end };
    }
    if (dateFilter === 'this_quarter') {
      const qMonth = Math.floor(month / 3) * 3;
      const start = new Date(year, qMonth, 1).toISOString().split('T')[0];
      const end = new Date(year, qMonth + 3, 0).toISOString().split('T')[0];
      return { start, end };
    }
    if (dateFilter === 'this_year') {
      const start = new Date(year, 0, 1).toISOString().split('T')[0];
      const end = new Date(year, 11, 31).toISOString().split('T')[0];
      return { start, end };
    }
    return { start: undefined, end: undefined };
  }, [dateFilter]);

  // Read actual database records
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const metrics = useMemo(() => {
    return DatabaseService.getDashboardMetrics(company.id, dateRange.start, dateRange.end);
  }, [company.id, dateRange, refreshVersion]);

  // Recent projects and activities
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const activities = useMemo(() => DatabaseService.getActivities(company.id, 8), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const clients = useMemo(() => DatabaseService.getClients(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tasks = useMemo(() => DatabaseService.getTasks(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const payments = useMemo(() => DatabaseService.getPayments(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const expenses = useMemo(() => DatabaseService.getExpenses(company.id), [company.id, refreshVersion]);

  const clientMap = useMemo(() => {
    const map = new Map<string, string>();
    clients.forEach((c) => map.set(c.id, c.organization || c.name));
    return map;
  }, [clients]);

  // Role permissions
  const isEmployee = currentRole === 'employee';
  const hasFinanceAccess = currentRole === 'owner' || currentRole === 'project_manager';

  // Task status distribution
  const taskStatusCounts = useMemo(() => {
    const counts = { 'To Do': 0, 'In Progress': 0, 'In Review': 0, Completed: 0 };
    tasks.forEach((t) => {
      if (counts[t.status] !== undefined) counts[t.status]++;
    });
    return counts;
  }, [tasks]);

  // Project status distribution
  const projectStatusCounts = useMemo(() => {
    const counts: Record<string, number> = { 'In Progress': 0, Planned: 0, 'On Hold': 0, Completed: 0 };
    projects.forEach((p) => {
      if (counts[p.status] !== undefined) counts[p.status]++;
    });
    return counts;
  }, [projects]);

  // Monthly Cash Flow data (last 4 months derived from payments and expenses)
  const cashFlowBreakdown = useMemo(() => {
    const months = ['Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'];
    const data = months.map((m) => ({ month: m, received: 0, spent: 0 }));

    payments.forEach((p) => {
      const d = new Date(p.paymentDate);
      const mStr = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      const found = data.find((dItem) => dItem.month === mStr);
      if (found) found.received += p.amount;
    });

    expenses.forEach((e) => {
      const d = new Date(e.expenseDate);
      const mStr = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      const found = data.find((dItem) => dItem.month === mStr);
      if (found) found.spent += e.amount;
    });

    return data;
  }, [payments, expenses]);

  // Max value for scaling visual chart bars
  const maxFlow = Math.max(
    ...cashFlowBreakdown.map((d) => Math.max(d.received, d.spent)),
    100000
  );

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome & Date Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Welcome back, {currentUser.name}
            </h2>
            <Badge variant={currentRole === 'owner' ? 'warning' : currentRole === 'project_manager' ? 'info' : 'success'}>
              {currentRole.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {company.name} · Real-time operational overview & financial metrics
          </p>
        </div>

        {/* Date Filter Segmented Control */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg self-start md:self-auto overflow-x-auto max-w-full">
          {[
            { id: 'all', label: 'All Time' },
            { id: 'this_month', label: 'This Month' },
            { id: 'last_month', label: 'Last Month' },
            { id: 'this_quarter', label: 'This Quarter' },
            { id: 'this_year', label: 'This Year' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setDateFilter(tab.id as DateFilterOption)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                dateFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Clients */}
        <div
          onClick={() => setActiveTab('clients')}
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-blue-600">
            <span className="text-xs font-semibold text-slate-600">Total Clients</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.totalClients}
          </div>
          <div className="mt-1 flex items-center text-[11px] text-slate-500">
            <span>Manage accounts</span>
            <ArrowUpRight className="w-3 h-3 ml-0.5 opacity-60 group-hover:opacity-100" />
          </div>
        </div>

        {/* Active Projects */}
        <div
          onClick={() => setActiveTab('projects', { status: 'In Progress' })}
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-indigo-600">
            <span className="text-xs font-semibold text-slate-600">Active Projects</span>
            <FolderKanban className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.activeProjects}
          </div>
          <div className="mt-1 flex items-center text-[11px] text-slate-500">
            <span>{metrics.completedProjects} completed projects</span>
            <ArrowUpRight className="w-3 h-3 ml-0.5 opacity-60 group-hover:opacity-100" />
          </div>
        </div>

        {/* Open Tasks */}
        <div
          onClick={() => setActiveTab('tasks', { status: 'open' })}
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-blue-600">
            <span className="text-xs font-semibold text-slate-600">Open Tasks</span>
            <CheckSquare className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.openTasks}
          </div>
          <div className="mt-1 flex items-center text-[11px] text-slate-500">
            <span>Across all active sprints</span>
            <ArrowUpRight className="w-3 h-3 ml-0.5 opacity-60 group-hover:opacity-100" />
          </div>
        </div>

        {/* Overdue Tasks (Highlighted Alert) */}
        <div
          onClick={() => setActiveTab('tasks', { status: 'overdue' })}
          className={`p-4 rounded-xl border transition-all cursor-pointer group ${
            metrics.overdueTasks > 0
              ? 'bg-rose-50/50 border-rose-200 hover:border-rose-400'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold ${metrics.overdueTasks > 0 ? 'text-rose-700' : 'text-slate-600'}`}>
              Overdue Tasks
            </span>
            <AlertTriangle className={`w-4 h-4 ${metrics.overdueTasks > 0 ? 'text-rose-600' : 'text-slate-400'}`} />
          </div>
          <div className={`mt-2 text-2xl font-bold tabular-nums ${metrics.overdueTasks > 0 ? 'text-rose-700' : 'text-slate-900'}`}>
            {metrics.overdueTasks}
          </div>
          <div className="mt-1 flex items-center text-[11px] text-rose-600">
            <span>{metrics.overdueTasks > 0 ? 'Requires immediate action' : 'All deadlines on track'}</span>
            <ArrowUpRight className="w-3 h-3 ml-0.5 opacity-60 group-hover:opacity-100" />
          </div>
        </div>
      </div>

      {/* Financial Overview Cards (Visible to Owner & PM with finance access) */}
      {hasFinanceAccess && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Invoices Issued */}
          <div
            onClick={() => setActiveTab('invoices')}
            className="bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium text-slate-600">Invoices Issued (Billed)</span>
              <Receipt className="w-4 h-4" />
            </div>
            <div className="mt-2 text-xl font-bold text-slate-900">
              <Currency amount={metrics.totalInvoicesIssued} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Total billing value</p>
          </div>

          {/* Payments Received (Actual Cash Collected) */}
          <div
            onClick={() => setActiveTab('payments')}
            className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20 hover:border-emerald-300 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-xs font-semibold text-emerald-900">Payments Received</span>
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-xl font-bold text-emerald-700">
              <Currency amount={metrics.totalPaymentsReceived} />
            </div>
            <p className="text-[11px] text-emerald-600 mt-1">Real cash collected in bank</p>
          </div>

          {/* Outstanding Payments (Receivables) */}
          <div
            onClick={() => setActiveTab('invoices', { status: 'unpaid' })}
            className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 hover:border-amber-300 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-amber-600">
              <span className="text-xs font-semibold text-amber-900">Outstanding Receivables</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-2 text-xl font-bold text-amber-700">
              <Currency amount={metrics.totalOutstanding} />
            </div>
            <p className="text-[11px] text-amber-600 mt-1">Pending client settlements</p>
          </div>

          {/* Total Recorded Expenses */}
          <div
            onClick={() => setActiveTab('expenses')}
            className="bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium text-slate-600">Recorded Expenses</span>
              <CreditCard className="w-4 h-4" />
            </div>
            <div className="mt-2 text-xl font-bold text-rose-600">
              <Currency amount={metrics.totalExpenses} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Net operating balance:</span>
              <span className={`font-semibold ${metrics.netCashFlow >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                <Currency amount={metrics.netCashFlow} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Charts & Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cashflow Chart (Owner/PM) or Task Distribution (Employee) */}
        {hasFinanceAccess ? (
          <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Monthly Operating Cashflow</h3>
                <p className="text-xs text-slate-500">Payments collected vs Operating expenses</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-emerald-500" />
                  <span className="text-slate-600">Collected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-rose-400" />
                  <span className="text-slate-600">Expenses</span>
                </div>
              </div>
            </div>

            {/* Visual Bar Chart */}
            <div className="space-y-4 pt-2">
              {cashFlowBreakdown.map((item) => {
                const receivedPercent = Math.min(100, (item.received / maxFlow) * 100);
                const spentPercent = Math.min(100, (item.spent / maxFlow) * 100);

                return (
                  <div key={item.month} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">{item.month}</span>
                      <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
                        <span className="text-emerald-700 font-medium">
                          +<Currency amount={item.received} />
                        </span>
                        <span className="text-rose-700 font-medium">
                          -<Currency amount={item.spent} />
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 h-3 bg-slate-50 rounded-full p-0.5 overflow-hidden">
                      {/* Received Bar */}
                      <div className="w-full bg-slate-100 rounded-full overflow-hidden flex justify-end">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${receivedPercent}%` }}
                        />
                      </div>
                      {/* Spent Bar */}
                      <div className="w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-400 rounded-full transition-all duration-500"
                          style={{ width: `${spentPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Sprint Task Distribution</h3>
                <p className="text-xs text-slate-500">Current status breakdown across all project tasks</p>
              </div>
              <button
                onClick={() => openQuickAdd('task')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              {Object.entries(taskStatusCounts).map(([status, count]) => (
                <div key={status} className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-500 block">{status}</span>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Project Status Breakdown & Fast Actions */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Project Portfolio Health</h3>
            <p className="text-xs text-slate-500 mb-4">Distribution by operational stage</p>

            <div className="space-y-3">
              {Object.entries(projectStatusCounts).map(([status, count]) => {
                const total = projects.length || 1;
                const percentage = Math.round((count / total) * 100);
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 font-medium">{status}</span>
                      <span className="text-slate-500 font-mono tabular-nums">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          status === 'Completed'
                            ? 'bg-emerald-500'
                            : status === 'In Progress'
                            ? 'bg-blue-600'
                            : status === 'Planned'
                            ? 'bg-indigo-400'
                            : 'bg-amber-400'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Unassigned tasks:</span>
              <span className={`font-mono font-bold ${metrics.unassignedTasks > 0 ? 'text-amber-600' : 'text-slate-500'}`}>
                {metrics.unassignedTasks}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs mt-2">
              <span className="text-slate-600">Company Currency:</span>
              <span className="font-mono font-semibold text-slate-800">
                {company.currency} ({company.currencySymbol})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Projects & Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Active Project Delivery</h3>
              <p className="text-xs text-slate-500">Deadlines, completion and client assignment</p>
            </div>
            <button
              onClick={() => setActiveTab('projects')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View all ({projects.length})
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3">Project & Client</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Due Date</th>
                  {hasFinanceAccess && <th className="px-5 py-3 text-right">Budget</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.slice(0, 5).map((project) => {
                  const isOverdue =
                    project.status !== 'Completed' &&
                    project.status !== 'Cancelled' &&
                    new Date(project.dueDate) < new Date();

                  return (
                    <tr
                      key={project.id}
                      onClick={() => setActiveTab('projects')}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{project.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {clientMap.get(project.clientId) || 'Client'}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <Badge
                          variant={
                            project.status === 'Completed'
                              ? 'success'
                              : project.status === 'In Progress'
                              ? 'info'
                              : project.status === 'On Hold'
                              ? 'warning'
                              : 'neutral'
                          }
                        >
                          {project.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3">
                        <div className="w-24">
                          <div className="flex justify-between text-[11px] text-slate-600 mb-1 font-mono">
                            <span>{project.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-600 h-full rounded-full"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`font-mono text-xs ${
                            isOverdue ? 'text-rose-600 font-semibold flex items-center gap-1' : 'text-slate-600'
                          }`}
                        >
                          {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                          {project.dueDate}
                        </span>
                      </td>
                      {hasFinanceAccess && (
                        <td className="px-5 py-3 text-right font-mono font-medium text-slate-800">
                          <Currency amount={project.budget} />
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real Activity Stream */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Recent Activities
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Audit Log</span>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto max-h-80">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No recent activities recorded.</p>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 leading-tight">
                      <span className="font-semibold text-slate-900">{act.userName}</span>{' '}
                      <span className="text-slate-600">{act.action}</span>{' '}
                      <span className="font-medium text-blue-600 truncate">{act.entityName}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
