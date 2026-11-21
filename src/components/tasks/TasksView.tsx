import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  User,
  Clock,
  MessageSquare,
  Send,
  MoreVertical,
  Kanban,
  List,
  FolderKanban,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Task, TaskPriority, TaskStatus } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';

export const TasksView: React.FC = () => {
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
  const [projectFilter, setProjectFilter] = useState<string>(activeFilter?.projectId || 'all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>(activeFilter?.status || 'all');
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formProjectId, setFormProjectId] = useState('');
  const [formAssigneeId, setFormAssigneeId] = useState('');
  const [formPriority, setFormPriority] = useState<TaskPriority>('Medium');
  const [formStatus, setFormStatus] = useState<TaskStatus>('To Do');
  const [formDueDate, setFormDueDate] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Work note input
  const [workNoteInput, setWorkNoteInput] = useState('');

  // Data
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tasks = useMemo(() => DatabaseService.getTasks(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const members = useMemo(() => DatabaseService.getMembers(company.id), [company.id, refreshVersion]);

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p.name])), [projects]);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members]);

  const isOverdueTask = (t: Task): boolean => {
    if (t.status === 'Completed') return false;
    return new Date(t.dueDate) < new Date();
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesProject = projectFilter === 'all' || t.projectId === projectFilter;

      let matchesAssignee = true;
      if (assigneeFilter === 'me') {
        matchesAssignee = t.assigneeId === currentUser.id;
      } else if (assigneeFilter === 'unassigned') {
        matchesAssignee = !t.assigneeId;
      } else if (assigneeFilter !== 'all') {
        matchesAssignee = t.assigneeId === assigneeFilter;
      }

      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;

      let matchesStatus = true;
      if (statusFilter === 'overdue') {
        matchesStatus = isOverdueTask(t);
      } else if (statusFilter === 'open') {
        matchesStatus = t.status !== 'Completed';
      } else if (statusFilter !== 'all') {
        matchesStatus = t.status === statusFilter;
      }

      return matchesSearch && matchesProject && matchesAssignee && matchesPriority && matchesStatus;
    });
  }, [tasks, searchQuery, projectFilter, assigneeFilter, priorityFilter, statusFilter, currentUser.id]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setSelectedTask(null);
    setFormTitle('');
    setFormProjectId(projects[0]?.id || '');
    setFormAssigneeId(currentUser.id);
    setFormPriority('Medium');
    setFormStatus('To Do');
    const defaultDue = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0];
    setFormDueDate(defaultDue);
    setFormDescription('');
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (t: Task, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedTask(t);
    setFormTitle(t.title);
    setFormProjectId(t.projectId);
    setFormAssigneeId(t.assigneeId || '');
    setFormPriority(t.priority);
    setFormStatus(t.status);
    setFormDueDate(t.dueDate);
    setFormDescription(t.description || '');
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Detail Modal
  const handleOpenDetail = (t: Task) => {
    setSelectedTask(t);
    setWorkNoteInput('');
    setDetailModalOpen(true);
  };

  // Save Task Form
  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formTitle.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (!formProjectId) {
      setFormError('Task must belong to a project.');
      return;
    }

    if (selectedTask) {
      DatabaseService.updateTask(
        {
          ...selectedTask,
          title: formTitle.trim(),
          projectId: formProjectId,
          assigneeId: formAssigneeId || undefined,
          priority: formPriority,
          status: formStatus,
          dueDate: formDueDate,
          description: formDescription.trim(),
        },
        currentUser.name,
        currentRole
      );
      addToast(`Updated task "${formTitle}"`);
    } else {
      const newTask: Task = {
        id: 'tsk-' + Date.now(),
        companyId: company.id,
        projectId: formProjectId,
        title: formTitle.trim(),
        description: formDescription.trim(),
        assigneeId: formAssigneeId || undefined,
        priority: formPriority,
        dueDate: formDueDate,
        status: formStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      DatabaseService.addTask(newTask, currentUser.name, currentRole);
      addToast(`Created task "${formTitle}"`);
    }

    setEditModalOpen(false);
    triggerRefresh();
  };

  // Quick Status change (e.g. from kanban drag or click)
  const handleQuickStatusChange = (task: Task, newStatus: TaskStatus, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    DatabaseService.updateTask({ ...task, status: newStatus }, currentUser.name, currentRole);
    addToast(`Moved task to "${newStatus}"`);
    triggerRefresh();
  };

  // Add work note
  const handleAddWorkNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !workNoteInput.trim()) return;

    DatabaseService.addTaskWorkNote(selectedTask.id, company.id, {
      authorId: currentUser.id,
      authorName: currentUser.name,
      content: workNoteInput.trim(),
    });

    setWorkNoteInput('');
    // Refresh selectedTask
    const updated = DatabaseService.getTasks(company.id).find((t) => t.id === selectedTask.id);
    if (updated) setSelectedTask(updated);
    addToast('Work note recorded');
    triggerRefresh();
  };

  const priorityBadge: Record<TaskPriority, 'danger' | 'warning' | 'info' | 'neutral'> = {
    Urgent: 'danger',
    High: 'warning',
    Medium: 'info',
    Low: 'neutral',
  };

  const kanbanColumns: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Completed'];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Tasks</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Assign work, prioritize sprint deliverables, track progress, and log engineering notes
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View Switcher */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg">
            <button
              onClick={() => setViewMode('board')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'board' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Kanban Board view"
            >
              <Kanban className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Quick Assignee Preset Filter */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setAssigneeFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                assigneeFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All Assignees
            </button>
            <button
              onClick={() => setAssigneeFilter('me')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                assigneeFilter === 'me' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              👤 Assigned to Me
            </button>
            <button
              onClick={() => setAssigneeFilter('unassigned')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                assigneeFilter === 'unassigned' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              ⚠️ Unassigned
            </button>
          </div>
        </div>

        {/* Dropdown Filters row */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          {/* Project select */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Project:</span>
            <select
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                if (activeFilter) clearActiveFilter();
              }}
              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="all">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                if (activeFilter) clearActiveFilter();
              }}
              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open (Non-Completed)</option>
              <option value="overdue">⚠️ Overdue</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="In Review">In Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {kanbanColumns.map((columnStatus) => {
            const columnTasks = filteredTasks.filter((t) => t.status === columnStatus);

            return (
              <div
                key={columnStatus}
                className="bg-slate-100/70 rounded-xl p-3 border border-slate-200/80 flex flex-col min-h-[450px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">{columnStatus}</span>
                    <span className="text-[11px] font-mono px-1.5 py-0.2 bg-white rounded border border-slate-200 text-slate-500">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                {/* Column Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {columnTasks.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                      No tasks in {columnStatus}
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const isOverdue = isOverdueTask(task);
                      const projectName = projectMap.get(task.projectId) || 'Project';
                      const assigneeName = memberMap.get(task.assigneeId || '');
                      const workNoteCount = task.workNotes?.length || 0;

                      return (
                        <div
                          key={task.id}
                          onClick={() => handleOpenDetail(task)}
                          className={`bg-white p-3.5 rounded-lg border shadow-xs hover:shadow-md hover:border-blue-400 transition-all cursor-pointer group ${
                            isOverdue
                              ? 'border-rose-300 ring-1 ring-rose-200'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide truncate max-w-[150px]">
                              {projectName}
                            </span>
                            <Badge variant={priorityBadge[task.priority]}>{task.priority}</Badge>
                          </div>

                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {task.title}
                          </h4>

                          {task.description && (
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          {/* Footer with due date, notes, and assignee */}
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-mono ${
                                  isOverdue ? 'text-rose-600 font-bold flex items-center gap-0.5' : 'text-slate-500'
                                }`}
                              >
                                {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                                {task.dueDate}
                              </span>
                              {workNoteCount > 0 && (
                                <span className="flex items-center gap-0.5 text-slate-400">
                                  <MessageSquare className="w-3 h-3" />
                                  <span>{workNoteCount}</span>
                                </span>
                              )}
                            </div>

                            {/* Assignee Avatar / Unassigned */}
                            {assigneeName ? (
                              <div
                                className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold"
                                title={`Assigned to ${assigneeName}`}
                              >
                                {assigneeName.charAt(0)}
                              </div>
                            ) : (
                              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                Unassigned
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="px-5 py-3.5">Task</th>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5">Assignee</th>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Due Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.map((task) => {
                const isOverdue = isOverdueTask(task);
                const assigneeName = memberMap.get(task.assigneeId || '');

                return (
                  <tr
                    key={task.id}
                    onClick={() => handleOpenDetail(task)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{task.title}</p>
                      {task.description && (
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">{task.description}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 font-medium">
                      {projectMap.get(task.projectId) || 'Project'}
                    </td>
                    <td className="px-5 py-3.5">
                      {assigneeName ? (
                        <span className="text-slate-800 font-medium">{assigneeName}</span>
                      ) : (
                        <span className="text-amber-600 font-semibold text-[11px]">⚠️ Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={priorityBadge[task.priority]}>{task.priority}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          task.status === 'Completed'
                            ? 'success'
                            : task.status === 'In Progress'
                            ? 'info'
                            : task.status === 'In Review'
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {task.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono">
                      <span className={isOverdue ? 'text-rose-600 font-bold flex items-center gap-1' : 'text-slate-600'}>
                        {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                        {task.dueDate}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => handleOpenEdit(task, e)}
                        className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={selectedTask ? 'Edit Task' : 'Create New Task'}
        subtitle="Define sprint task, allocate employee assignee, and set deadline"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. Integrate Razorpay & Stripe Webhooks"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formProjectId}
                onChange={(e) => setFormProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assignee
              </label>
              <select
                value={formAssigneeId}
                onChange={(e) => setFormAssigneeId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Unassigned --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.designation})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="In Review">In Review</option>
                <option value="Completed">Completed</option>
              </select>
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Task Description</label>
            <textarea
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Detailed acceptance criteria, technical requirements, edge cases..."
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
              {selectedTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Task Details Modal with Work Notes */}
      {selectedTask && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={selectedTask.title}
          subtitle={`Project: ${projectMap.get(selectedTask.projectId) || 'Project'}`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            {/* Metadata badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Priority</span>
                <div className="mt-0.5">
                  <Badge variant={priorityBadge[selectedTask.priority]}>{selectedTask.priority}</Badge>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Status</span>
                <div className="mt-0.5">
                  <Badge
                    variant={
                      selectedTask.status === 'Completed'
                        ? 'success'
                        : selectedTask.status === 'In Progress'
                        ? 'info'
                        : selectedTask.status === 'In Review'
                        ? 'warning'
                        : 'neutral'
                    }
                  >
                    {selectedTask.status}
                  </Badge>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Assignee</span>
                <p className="text-xs font-bold text-slate-900 mt-0.5">
                  {memberMap.get(selectedTask.assigneeId || '') || 'Unassigned'}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Due Date</span>
                <p
                  className={`text-xs font-mono mt-0.5 ${
                    isOverdueTask(selectedTask) ? 'text-rose-600 font-bold' : 'text-slate-700'
                  }`}
                >
                  {selectedTask.dueDate}
                </p>
              </div>
            </div>

            {/* Quick Status Bar */}
            <div className="flex items-center gap-2 p-2.5 bg-slate-100 rounded-lg text-xs">
              <span className="text-slate-500 font-medium shrink-0">Move to:</span>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {kanbanColumns.map((st) => (
                  <button
                    key={st}
                    onClick={() => handleQuickStatusChange(selectedTask, st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      selectedTask.status === st
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {selectedTask.description && (
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Description
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200/60">
                  {selectedTask.description}
                </p>
              </div>
            )}

            {/* Work Notes Feed (Requirement: Employees can log work notes) */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                Work Notes & Activity ({selectedTask.workNotes?.length || 0})
              </h4>

              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                {!selectedTask.workNotes || selectedTask.workNotes.length === 0 ? (
                  <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg text-center">
                    No work notes added yet. Developers can log status updates below.
                  </p>
                ) : (
                  selectedTask.workNotes.map((note) => (
                    <div key={note.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span className="font-semibold text-slate-800">{note.authorName}</span>
                        <span className="font-mono text-[10px]">
                          {new Date(note.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{note.content}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddWorkNote} className="flex gap-2">
                <input
                  type="text"
                  value={workNoteInput}
                  onChange={(e) => setWorkNoteInput(e.target.value)}
                  placeholder={`Add a work note as ${currentUser.name}...`}
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={!workNoteInput.trim()}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 transition-colors"
                >
                  <Send className="w-3 h-3" />
                  <span>Post Note</span>
                </button>
              </form>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
