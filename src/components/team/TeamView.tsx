import React, { useState, useMemo } from 'react';
import {
  UserRound,
  Plus,
  Mail,
  Phone,
  ShieldCheck,
  Briefcase,
  UserCheck,
  CheckSquare,
  FolderKanban,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DatabaseService } from '../../lib/db';
import { CompanyMember, UserRole } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';

export const TeamView: React.FC = () => {
  const { company, currentUser, currentRole, addToast, triggerRefresh, refreshVersion, setActiveTab } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CompanyMember | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Form
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formDesignation, setFormDesignation] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('employee');
  const [formError, setFormError] = useState('');

  // Data
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const members = useMemo(() => DatabaseService.getMembers(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tasks = useMemo(() => DatabaseService.getTasks(company.id), [company.id, refreshVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projects = useMemo(() => DatabaseService.getProjects(company.id), [company.id, refreshVersion]);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch =
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.designation.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'all' || m.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [members, searchQuery, roleFilter]);

  const handleOpenAdd = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormDesignation('Full-Stack Engineer');
    setFormRole('employee');
    setFormError('');
    setAddModalOpen(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim() || !formEmail.trim()) {
      setFormError('Member name and email address are required.');
      return;
    }

    // Check duplicate email in company
    const existing = members.find((m) => m.email.toLowerCase() === formEmail.trim().toLowerCase());
    if (existing) {
      setFormError('A team member with this email is already registered in this workspace.');
      return;
    }

    const newMember: CompanyMember = {
      id: 'usr-' + Date.now(),
      companyId: company.id,
      userId: 'usr-' + Date.now(),
      name: formName.trim(),
      email: formEmail.trim(),
      phone: formPhone.trim(),
      designation: formDesignation.trim(),
      role: formRole,
      status: 'active',
      joinedAt: new Date().toISOString(),
      avatarColor: 'bg-blue-600',
    };

    DatabaseService.addMember(newMember);
    addToast(`Invited ${newMember.name} as ${newMember.role.replace('_', ' ').toUpperCase()}`);
    setAddModalOpen(false);
    triggerRefresh();
  };

  const roleBadges: Record<UserRole, { label: string; variant: 'warning' | 'info' | 'success'; icon: any }> = {
    owner: { label: 'Owner / Admin', variant: 'warning', icon: ShieldCheck },
    project_manager: { label: 'Project Manager', variant: 'info', icon: Briefcase },
    employee: { label: 'Employee / Dev', variant: 'success', icon: UserCheck },
  };

  const memberTasks = useMemo(() => {
    if (!selectedMember) return [];
    return tasks.filter((t) => t.assigneeId === selectedMember.id);
  }, [tasks, selectedMember]);

  const canManageTeam = currentRole === 'owner';

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Team Members</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage agency personnel, assign role-based access permissions, and track active workloads
          </p>
        </div>

        {canManageTeam && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, designation..."
            className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {(['all', 'owner', 'project_manager', 'employee'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap capitalize ${
                roleFilter === r
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {r === 'all' ? 'All Roles' : r.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMembers.map((member) => {
          const assignedTasks = tasks.filter((t) => t.assigneeId === member.id);
          const openCount = assignedTasks.filter((t) => t.status !== 'Completed').length;
          const roleInfo = roleBadges[member.role];
          const RoleIcon = roleInfo.icon;

          return (
            <div
              key={member.id}
              onClick={() => {
                setSelectedMember(member);
                setDetailModalOpen(true);
              }}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl text-white font-bold flex items-center justify-center text-sm shadow-xs ${
                        member.avatarColor || 'bg-blue-600'
                      }`}
                    >
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {member.name}
                      </h3>
                      <p className="text-xs text-slate-500">{member.designation}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-600 mt-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{member.email}</span>
                  </div>
                  {member.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{member.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <Badge variant={roleInfo.variant}>
                  <RoleIcon className="w-3 h-3" />
                  <span>{roleInfo.label}</span>
                </Badge>
                <span className="font-mono text-slate-500 font-medium">
                  {openCount} active {openCount === 1 ? 'task' : 'tasks'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Invite Team Member"
        subtitle="Add a new employee or manager to this company workspace"
        maxWidth="md"
      >
        <form onSubmit={handleSaveMember} className="space-y-4">
          {formError && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Arun Kumar"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Work Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="arun@acrobyte.io"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="+91 98765 00000"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Designation
              </label>
              <input
                type="text"
                value={formDesignation}
                onChange={(e) => setFormDesignation(e.target.value)}
                placeholder="Senior QA Engineer"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              System Role & Permissions <span className="text-rose-500">*</span>
            </label>
            <select
              value={formRole}
              onChange={(e) => setFormRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
            >
              <option value="employee">Employee / Developer (View assigned work, log notes)</option>
              <option value="project_manager">Project Manager (Manage projects, assign tasks)</option>
              <option value="owner">Owner / Admin (Full business & financial access)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Invite Member
            </button>
          </div>
        </form>
      </Modal>

      {/* Member Details Modal */}
      {selectedMember && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={selectedMember.name}
          subtitle={selectedMember.designation}
          maxWidth="lg"
        >
          <div className="space-y-5">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Role:</span>
                <Badge variant={roleBadges[selectedMember.role].variant}>
                  {roleBadges[selectedMember.role].label}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="font-medium text-slate-800">{selectedMember.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Phone:</span>
                <span className="font-medium text-slate-800">{selectedMember.phone || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Joined:</span>
                <span className="font-mono text-slate-600">
                  {new Date(selectedMember.joinedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                Assigned Tasks ({memberTasks.length})
              </h4>

              {memberTasks.length === 0 ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg text-center">
                  No tasks assigned to this employee currently.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
                  {memberTasks.map((t) => (
                    <div key={t.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50">
                      <div>
                        <p className="font-medium text-slate-800">{t.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Due: {t.dueDate}</p>
                      </div>
                      <Badge variant={t.status === 'Completed' ? 'success' : 'info'}>
                        {t.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
