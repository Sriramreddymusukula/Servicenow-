import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Lock,
  Network,
  PlusCircle,
  Search,
  Send,
  User,
} from 'lucide-react';
import { CATEGORIES, STATUS_OPTIONS } from '../data/mockData';
import { useUniConnect } from '../context/UniConnectContext';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge';
import { Timeline } from '../components/Timeline';
import {
  formatDate,
  formatDateTime,
  isConfidentialTeam,
} from '../utils/caseHelpers';

export function StaffPortalPage() {
  const { activeRole, cases, updateDepartmentTask, loopInDepartment } =
    useUniConnect();

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState(null);

  // Task edit form state
  const [taskStatus, setTaskStatus] = useState('Assigned');
  const [ownerName, setOwnerName] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [confidentialNote, setConfidentialNote] = useState('');
  const [formError, setFormError] = useState('');

  // Loop-in another department state
  const [loopInDept, setLoopInDept] = useState('');
  const [loopInReason, setLoopInReason] = useState('');

  const isConfidentialRole = isConfidentialTeam(activeRole);

  const teamItems = useMemo(() => {
    return cases
      .map((c) => {
        const myTask = c.tasks.find((t) => t.team === activeRole);
        if (!myTask) return null;
        return { caseItem: c, task: myTask };
      })
      .filter(Boolean);
  }, [cases, activeRole]);

  const filteredItems = useMemo(() => {
    return teamItems.filter(({ caseItem, task }) => {
      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        caseItem.id.toLowerCase().includes(q) ||
        caseItem.studentName.toLowerCase().includes(q) ||
        caseItem.studentId.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [teamItems, statusFilter, searchQuery]);

  useEffect(() => {
    if (
      filteredItems.length > 0 &&
      !filteredItems.some((item) => item.caseItem.id === selectedCaseId)
    ) {
      setSelectedCaseId(filteredItems[0].caseItem.id);
    } else if (filteredItems.length === 0) {
      setSelectedCaseId(null);
    }
  }, [filteredItems, selectedCaseId]);

  const activeEntry =
    filteredItems.find((item) => item.caseItem.id === selectedCaseId) ||
    filteredItems[0] ||
    null;

  const availableLoopInDepartments = useMemo(() => {
    if (!activeEntry) return [];
    const assignedTeams = new Set(activeEntry.caseItem.tasks.map((t) => t.team));
    return CATEGORIES.filter((c) => !assignedTeams.has(c.team));
  }, [activeEntry]);

  useEffect(() => {
    if (activeEntry) {
      setTaskStatus(activeEntry.task.status);
      setOwnerName(activeEntry.task.owner);
      setActionNote('');
      setConfidentialNote(activeEntry.task.confidentialNotes || '');
      setFormError('');
      setLoopInDept(availableLoopInDepartments[0]?.id || '');
      setLoopInReason('');
    }
  }, [
    activeEntry?.caseItem.id,
    activeEntry?.task.id,
    activeEntry?.task.status,
    activeRole,
  ]);

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!activeEntry) return;

    if (!actionNote.trim() && taskStatus === activeEntry.task.status) {
      setFormError('Change the status or enter an action note before saving.');
      return;
    }

    setFormError('');
    updateDepartmentTask({
      caseId: activeEntry.caseItem.id,
      taskId: activeEntry.task.id,
      newStatus: taskStatus,
      actionNote,
      confidentialNote: isConfidentialRole ? confidentialNote : undefined,
      ownerName,
      actorRole: activeRole,
    });
    setActionNote('');
  };

  const handleLoopIn = (e) => {
    e.preventDefault();
    if (!activeEntry || !loopInDept) return;
    loopInDepartment({
      caseId: activeEntry.caseItem.id,
      departmentId: loopInDept,
      reason: loopInReason,
      actorRole: activeRole,
    });
    setLoopInReason('');
  };

  const countsByStatus = useMemo(() => {
    const counts = { All: teamItems.length };
    STATUS_OPTIONS.forEach((s) => {
      counts[s] = teamItems.filter((i) => i.task.status === s).length;
    });
    return counts;
  }, [teamItems]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            Joined-Up Department Workspace (1 of 12 Teams)
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
            {activeRole} Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View the student’s concern once, see which other departments are
            connected on the same case, and coordinate without repeating questions.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Case ID, student name or ID..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </div>

      {/* Status Filters */}
      <div className="mt-4 flex flex-wrap gap-2">
        {['All', ...STATUS_OPTIONS].map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#0f2942] bg-[#0f2942] text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{status}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {countsByStatus[status] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split View */}
      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 font-display text-lg font-semibold text-slate-900">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()} tasks for{' '}
            {activeRole}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try changing the status filter or switch to another department role in
            the top bar.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Task List */}
          <div className="space-y-3 lg:col-span-5">
            {filteredItems.map(({ caseItem, task }) => {
              const isSelected = activeEntry?.caseItem.id === caseItem.id;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setSelectedCaseId(caseItem.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#0f2942] bg-white shadow-sm ring-2 ring-[#0f2942]/10'
                      : 'border-slate-200 bg-white/85 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#0f2942]">
                        {caseItem.id}
                      </span>
                      <UrgencyBadge urgency={caseItem.urgency} />
                    </div>
                    <StatusBadge status={task.status} size="sm" />
                  </div>

                  <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-700">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-semibold">{caseItem.studentName}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{caseItem.studentId}</span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                    {task.lastUpdate}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{caseItem.tasks.length} connected depts</span>
                    <span>Updated {formatDate(task.updatedAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Case Detail & Update Panel */}
          {activeEntry && (
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                {/* Case & Student Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#0f2942] px-2.5 py-1 font-mono text-xs font-bold text-white">
                        {activeEntry.caseItem.id}
                      </span>
                      <StatusBadge status={activeEntry.task.status} />
                      <UrgencyBadge urgency={activeEntry.caseItem.urgency} />
                    </div>
                    <h2 className="mt-2.5 font-display text-lg font-bold text-slate-900">
                      {activeEntry.caseItem.studentName}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        ({activeEntry.caseItem.studentId})
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activeEntry.caseItem.studentProgram} • Submitted{' '}
                      {formatDateTime(activeEntry.caseItem.createdAt)}
                    </p>
                  </div>

                  <div className="text-right text-xs text-slate-500">
                    <p>Overall Case Status</p>
                    <div className="mt-1">
                      <StatusBadge
                        status={activeEntry.caseItem.overallStatus}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Connected Departments Shared Awareness Matrix (Solves Pb 3: No communication b/w depts) */}
                <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0f2942]">
                      <Network className="h-4 w-4 text-teal-600" />
                      <span>
                        Connected Departments on {activeEntry.caseItem.id} (
                        {activeEntry.caseItem.tasks.length} of 12)
                      </span>
                    </div>
                    {activeEntry.caseItem.coordinator && (
                      <span className="text-[11px] font-medium text-slate-600">
                        Lead: {activeEntry.caseItem.coordinator}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {activeEntry.caseItem.tasks.map((t) => {
                      const isMine = t.team === activeRole;
                      const hideSensitive =
                        isConfidentialTeam(t.team) && t.team !== activeRole;
                      return (
                        <div
                          key={t.id}
                          className={`rounded-xl border p-2.5 text-xs ${
                            isMine
                              ? 'border-teal-400 bg-white shadow-2xs'
                              : 'border-slate-200 bg-white/80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-semibold text-slate-900">
                              {t.team} {isMine && '(You)'}
                            </span>
                            <StatusBadge status={t.status} size="sm" />
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500">
                            Owner: {t.owner}
                          </p>
                          <p className="mt-1 line-clamp-1 text-[11px] text-slate-600">
                            {hideSensitive ? (
                              <span className="inline-flex items-center gap-1 italic text-slate-400">
                                <Lock className="h-3 w-3" />
                                Clinical notes restricted to {t.team}
                              </span>
                            ) : (
                              t.lastUpdate
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Department-scoped Context */}
                <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Student’s Submitted Story (Captured Once)
                    </span>
                    <span className="text-[11px] font-medium text-teal-700">
                      Your Focus: {activeEntry.task.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {activeEntry.caseItem.description}
                  </p>
                </div>

                {/* Update Department Task Form */}
                <form onSubmit={handleSaveUpdate} className="mt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Update {activeRole} Task
                    </h3>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="task-status-select"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Task Status
                      </label>
                      <select
                        id="task-status-select"
                        value={taskStatus}
                        onChange={(e) => setTaskStatus(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm font-medium text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="task-owner-input"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Assigned Staff Member
                      </label>
                      <input
                        id="task-owner-input"
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="staff-action-note"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Shared Action Note (visible to student & case timeline)
                    </label>
                    <textarea
                      id="staff-action-note"
                      rows={3}
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      placeholder={`Add an update from ${activeRole} (e.g., documents reviewed, session scheduled, approval issued)...`}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>

                  {isConfidentialRole && (
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-3.5">
                      <label
                        htmlFor="confidential-clinical-note"
                        className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-teal-900"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        Confidential Clinical Note (Restricted to {activeRole})
                      </label>
                      <textarea
                        id="confidential-clinical-note"
                        rows={2}
                        value={confidentialNote}
                        onChange={(e) => setConfidentialNote(e.target.value)}
                        placeholder={`Internal clinical observations — never visible to other departments, Admin, or student.`}
                        className="w-full rounded-xl border border-teal-200 bg-white p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-teal-700"
                    >
                      {taskStatus === 'Resolved' ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>Save & Notify Student</span>
                    </button>
                  </div>
                </form>

                {/* Warm Referral: Loop In Another Department */}
                {availableLoopInDepartments.length > 0 && (
                  <form
                    onSubmit={handleLoopIn}
                    className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0f2942]">
                      <PlusCircle className="h-4 w-4 text-teal-600" />
                      <span>
                        Need Another Team? Loop In Department on {activeEntry.caseItem.id}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Connect another one of the 12 university departments directly onto
                      this unified case so the student never repeats their story.
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-12">
                      <select
                        aria-label="Select department to loop in"
                        value={loopInDept}
                        onChange={(e) => setLoopInDept(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 sm:col-span-5"
                      >
                        {availableLoopInDepartments.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={loopInReason}
                        onChange={(e) => setLoopInReason(e.target.value)}
                        placeholder="Optional handoff context..."
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 sm:col-span-4"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#0f2942] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163a5f] sm:col-span-3"
                      >
                        + Loop In Team
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Shared Cross-Department Timeline */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Shared Case Timeline
                    </h3>
                    <p className="text-xs text-slate-500">
                      Cross-department updates with automatic privacy filtering for
                      sensitive clinical notes.
                    </p>
                  </div>
                </div>
                <Timeline
                  entries={activeEntry.caseItem.timeline}
                  viewerRole={activeRole}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
