import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  Building,
  Edit2,
  Trash2,
  LayoutGrid,
  List,
  CheckSquare,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { Project, ProjectStatus } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { Currency } from '../common/CurrencyFormatter';

export const ProjectsView: React.FC = () => {
  const {
    company,
    currentUser,
    currentRole,
    addToast,
    triggerRefresh,
    refreshVersion,
    activeFilter,
    clearActiveFilter,
    setActiveTab,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(activeFilter?.status || 'all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formClientId, setFormClientId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formBudget, setFormBudget] = useState<number>(100000);
  const [formStartDate, setFormStartDate] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formManagerId, setFormManagerId] = useState('');
  const [formStatus, setFormStatus] = useState<ProjectStatus>('In Progress');
  const [formProgress, setFormProgress] = useState<number>(0);
  const [formError, setFormError] = useState('');

  // Data
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const clients = useMemo(() => DatabaseService.getClients(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const members = useMemo(() => DatabaseService.getMembers(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allTasks = useMemo(() => DatabaseService.getTasks(company.id), [company.id, refreshVersion]);

  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c.organization])), [clients]);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members]);

  const isOverdueProject = (project: Project): boolean => {
    if (project.status === 'Completed' || project.status === 'Cancelled') return false;
    return new Date(project.dueDate) < new Date();
  };

  // Filter projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (clientMap.get(p.clientId) || '').toLowerCase().includes(searchQuery.toLowerCase());

      const isOverdue = isOverdueProject(p);
      let matchesStatus = true;
      if (statusFilter === 'overdue') {
        matchesStatus = isOverdue;
      } else if (statusFilter !== 'all') {
        matchesStatus = p.status === statusFilter;
      }

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter, clientMap]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setSelectedProject(null);
    setFormName('');
    setFormClientId(clients[0]?.id || '');
    setFormDescription('');
    setFormBudget(250000);
    const today = new Date().toISOString().split('T')[0];
    const defaultDue = new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString().split('T')[0];
    setFormStartDate(today);
    setFormDueDate(defaultDue);
    setFormManagerId(members[0]?.id || currentUser.id);
    setFormStatus('In Progress');
    setFormProgress(0);
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (p: Project, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedProject(p);
    setFormName(p.name);
    setFormClientId(p.clientId);
    setFormDescription(p.description);
    setFormBudget(p.budget);
    setFormStartDate(p.startDate);
    setFormDueDate(p.dueDate);
    setFormManagerId(p.managerId);
    setFormStatus(p.status);
    setFormProgress(p.progress);
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Detail Modal
  const handleOpenDetail = (p: Project) => {
    setSelectedProject(p);
    setDetailModalOpen(true);
  };

  // Save Project Form
  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim()) {
      setFormError('Project name is required.');
      return;
    }
    if (!formClientId) {
      setFormError('A client must be linked to the project.');
      return;
    }
    if (formBudget < 0) {
      setFormError('Budget cannot be negative.');
      return;
    }

    if (selectedProject) {
      DatabaseService.updateProject(
        {
          ...selectedProject,
          name: formName.trim(),
          clientId: formClientId,
          description: formDescription.trim(),
          budget: Number(formBudget),
          startDate: formStartDate,
          dueDate: formDueDate,
          managerId: formManagerId,
          status: formStatus,
          progress: Number(formProgress),
        },
        currentUser.name,
        currentRole
      );
      addToast(`Updated project "${formName}"`);
    } else {
      const newProject: Project = {
        id: 'prj-' + Date.now(),
        companyId: company.id,
        clientId: formClientId,
        name: formName.trim(),
        description: formDescription.trim(),
        budget: Number(formBudget),
        startDate: formStartDate,
        dueDate: formDueDate,
        managerId: formManagerId,
        status: formStatus,
        progress: Number(formProgress),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      DatabaseService.addProject(newProject, currentUser.name, currentRole);
      addToast(`Created project "${formName}"`);
    }

    setEditModalOpen(false);
    triggerRefresh();
  };

  // Cancel / Toggle Project
  const handleCancelProject = () => {
    if (!selectedProject) return;
    DatabaseService.archiveProject(selectedProject.id, company.id, currentUser.name, currentRole);
    addToast(
      selectedProject.status === 'Cancelled'
        ? `Reactivated project "${selectedProject.name}"`
        : `Cancelled project "${selectedProject.name}"`
    );
    setCancelConfirmOpen(false);
    triggerRefresh();
  };

  const projectTasks = useMemo(() => {
    if (!selectedProject) return [];
    return allTasks.filter((t) => t.projectId === selectedProject.id);
  }, [allTasks, selectedProject]);

  const canManageProjects = currentRole === 'owner' || currentRole === 'project_manager';

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Projects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Deliver client solutions, monitor milestone progress, and prevent delivery delays
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {canManageProjects && (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or clients..."
            className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {['all', 'In Progress', 'Planned', 'On Hold', 'Completed', 'overdue'].map((st) => (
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
              {st === 'overdue' ? '⚠️ Overdue' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Project View */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={
            searchQuery
              ? `No projects matched "${searchQuery}".`
              : 'Create a new project linked to an active client.'
          }
          actionLabel={canManageProjects ? 'Create Project' : undefined}
          onAction={canManageProjects ? handleOpenAdd : undefined}
        />
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const isOverdue = isOverdueProject(project);
            const clientName = clientMap.get(project.clientId) || 'Client';
            const managerName = memberMap.get(project.managerId) || 'Manager';
            const projectTaskCount = allTasks.filter((t) => t.projectId === project.id).length;

            return (
              <div
                key={project.id}
                onClick={() => handleOpenDetail(project)}
                className={`bg-white rounded-xl border p-5 flex flex-col justify-between hover:shadow-md transition-all cursor-pointer group ${
                  isOverdue ? 'border-rose-300 ring-1 ring-rose-300/50' : 'border-slate-200 hover:border-blue-400'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide truncate">
                      {clientName}
                    </span>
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
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {project.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {project.description || 'No project description provided.'}
                  </p>
                </div>

                <div className="mt-5 space-y-3 pt-3 border-t border-slate-100">
                  {/* Progress bar */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                      <span className="font-medium">Progress</span>
                      <span className="font-mono font-semibold">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          project.status === 'Completed'
                            ? 'bg-emerald-500'
                            : isOverdue
                            ? 'bg-rose-500'
                            : 'bg-blue-600'
                        }`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Due Date & Tasks */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span
                        className={`font-mono text-[11px] ${
                          isOverdue ? 'text-rose-600 font-bold flex items-center gap-1' : 'text-slate-600'
                        }`}
                      >
                        {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                        {project.dueDate}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                      <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
                      <span>{projectTaskCount} tasks</span>
                    </div>
                  </div>

                  {/* Manager and Budget */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100/70">
                    <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                      Lead: {managerName}
                    </span>
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      <Currency amount={project.budget} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Progress</th>
                  <th className="px-5 py-3.5">Due Date</th>
                  <th className="px-5 py-3.5">Budget</th>
                  {canManageProjects && <th className="px-5 py-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => {
                  const isOverdue = isOverdueProject(project);
                  return (
                    <tr
                      key={project.id}
                      onClick={() => handleOpenDetail(project)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{project.name}</p>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">{project.description}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {clientMap.get(project.clientId) || 'Client'}
                      </td>
                      <td className="px-5 py-3.5">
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
                      <td className="px-5 py-3.5">
                        <div className="w-20">
                          <span className="font-mono text-[11px] text-slate-700">{project.progress}%</span>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1 overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${project.progress}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono">
                        <span className={isOverdue ? 'text-rose-600 font-bold flex items-center gap-1' : 'text-slate-600'}>
                          {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                          {project.dueDate}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-800">
                        <Currency amount={project.budget} />
                      </td>
                      {canManageProjects && (
                        <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={(e) => handleOpenEdit(project, e)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg"
                              title="Edit Project"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Project Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={selectedProject ? 'Edit Project' : 'Create New Project'}
        subtitle="Define project scope, budget, deadlines, and assigned client"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Zenith Omnichannel E-Commerce"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                Project Manager / Lead
              </label>
              <select
                value={formManagerId}
                onChange={(e) => setFormManagerId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Budget ({company.currencySymbol})
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={formBudget}
                onChange={(e) => setFormBudget(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Due Date
              </label>
              <input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Progress ({formProgress}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={formProgress}
                onChange={(e) => setFormProgress(Number(e.target.value))}
                className="w-full accent-blue-600 mt-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description & Scope</label>
            <textarea
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Key project deliverables, milestones, tech stack..."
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
              {selectedProject ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Project Details Modal */}
      {selectedProject && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={selectedProject.name}
          subtitle={`Client: ${clientMap.get(selectedProject.clientId) || 'Client'}`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            {/* Overview cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Status</span>
                <div className="mt-0.5">
                  <Badge variant={selectedProject.status === 'Completed' ? 'success' : 'info'}>
                    {selectedProject.status}
                  </Badge>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Budget</span>
                <p className="text-xs font-bold text-slate-900 mt-0.5">
                  <Currency amount={selectedProject.budget} />
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Due Date</span>
                <p
                  className={`text-xs font-mono mt-0.5 ${
                    isOverdueProject(selectedProject) ? 'text-rose-600 font-bold' : 'text-slate-700'
                  }`}
                >
                  {selectedProject.dueDate}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Progress</span>
                <p className="text-xs font-mono font-bold text-blue-600 mt-0.5">
                  {selectedProject.progress}%
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                Description
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedProject.description || 'No description provided.'}
              </p>
            </div>

            {/* Tasks under this project */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                  Project Tasks ({projectTasks.length})
                </h4>
                <button
                  onClick={() => {
                    setDetailModalOpen(false);
                    setActiveTab('tasks', { projectId: selectedProject.id });
                  }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  Manage tasks →
                </button>
              </div>

              {projectTasks.length === 0 ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg text-center">
                  No tasks created under this project yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {projectTasks.map((t) => (
                    <div key={t.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                      <div>
                        <p className="font-semibold text-slate-800">{t.title}</p>
                        <p className="text-[11px] text-slate-500">
                          Assignee: {memberMap.get(t.assigneeId || '') || 'Unassigned'} · Due: {t.dueDate}
                        </p>
                      </div>
                      <Badge
                        variant={
                          t.status === 'Completed'
                            ? 'success'
                            : t.status === 'In Progress'
                            ? 'info'
                            : t.status === 'In Review'
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {t.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Project Manager: {memberMap.get(selectedProject.managerId)}</span>
              {canManageProjects && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setDetailModalOpen(false);
                      handleOpenEdit(selectedProject);
                    }}
                    className="px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium"
                  >
                    Edit Project
                  </button>
                  <button
                    onClick={() => {
                      setDetailModalOpen(false);
                      setCancelConfirmOpen(true);
                    }}
                    className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg font-medium"
                  >
                    {selectedProject.status === 'Cancelled' ? 'Reactivate' : 'Cancel Project'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Cancel Confirmation */}
      <ConfirmDialog
        isOpen={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        onConfirm={handleCancelProject}
        title={selectedProject?.status === 'Cancelled' ? 'Reactivate Project' : 'Cancel Project'}
        message={`Are you sure you want to ${
          selectedProject?.status === 'Cancelled' ? 'reactivate' : 'cancel'
        } "${selectedProject?.name}"?`}
        confirmLabel={selectedProject?.status === 'Cancelled' ? 'Reactivate' : 'Cancel Project'}
        isDestructive={selectedProject?.status !== 'Cancelled'}
      />
    </div>
  );
};
