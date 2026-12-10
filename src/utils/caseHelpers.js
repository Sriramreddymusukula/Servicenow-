import { CATEGORIES } from '../data/mockData';

const CONFIDENTIAL_TEAMS = new Set(
  CATEGORIES.filter((c) => c.isConfidential).map((c) => c.team)
);

export function isConfidentialTeam(teamName) {
  return CONFIDENTIAL_TEAMS.has(teamName);
}

/**
 * Automatically assigns the specialist working in `teamName` who currently has
 * the fewest active (non-resolved) tasks across all existing cases.
 */
export function autoAssignEmployee(teamName, cases = []) {
  const deptMeta = CATEGORIES.find((c) => c.team === teamName || c.id === teamName);
  const roster = deptMeta?.employees || [
    { name: deptMeta?.defaultOwner || 'Support Specialist', role: 'Case Specialist' },
  ];

  // Count open (non-resolved) tasks currently owned by each employee in this department
  const activeCounts = new Map(roster.map((emp) => [emp.name, 0]));
  cases.forEach((c) => {
    (c.tasks || []).forEach((task) => {
      if (task.team === teamName && task.status !== 'Resolved') {
        activeCounts.set(task.owner, (activeCounts.get(task.owner) || 0) + 1);
      }
    });
  });

  // Pick the employee in the department with the lowest active workload
  let selected = roster[0];
  let minLoad = activeCounts.get(selected.name) ?? 0;

  for (const emp of roster) {
    const load = activeCounts.get(emp.name) ?? 0;
    if (load < minLoad) {
      minLoad = load;
      selected = emp;
    }
  }

  return {
    owner: selected.name,
    ownerRole: selected.role,
    activeLoad: minLoad,
    rosterSize: roster.length,
  };
}

export function computeOverallStatus(tasks) {
  if (!tasks || tasks.length === 0) return 'Submitted';
  const statuses = tasks.map((t) => t.status);
  if (statuses.every((s) => s === 'Resolved')) return 'Resolved';
  if (statuses.some((s) => s === 'In Progress' || s === 'Resolved')) return 'In Progress';
  if (statuses.some((s) => s === 'Assigned')) return 'Assigned';
  return 'Submitted';
}

export function computeCaseProgress(caseItem) {
  if (!caseItem || !caseItem.tasks || caseItem.tasks.length === 0) {
    return caseItem?.overallStatus === 'Resolved' ? 100 : 15;
  }

  const weights = {
    Submitted: 15,
    Assigned: 35,
    'In Progress': 68,
    Resolved: 100,
  };

  const total = caseItem.tasks.reduce((sum, t) => sum + (weights[t.status] ?? 15), 0);
  return Math.round(total / caseItem.tasks.length);
}

export function computeEstimatedResolution(categories, urgency, tasks = []) {
  if (tasks.length > 0 && tasks.every((t) => t.status === 'Resolved')) {
    return 'All tasks resolved';
  }

  const maxHours = categories.reduce((max, catName) => {
    const found = CATEGORIES.find((c) => c.id === catName);
    return Math.max(max, found ? found.estimatedHours : 48);
  }, 24);

  const multiplier = urgency === 'Urgent' ? 0.5 : urgency === 'High' ? 0.75 : 1;
  const adjusted = Math.max(12, Math.round(maxHours * multiplier));

  if (adjusted <= 24) return 'Within 24 hours';
  const days = Math.ceil(adjusted / 24);
  return `${days}–${days + 1} business days`;
}

export function getNextCaseId(cases) {
  const maxNum = cases.reduce((max, c) => {
    const match = /^UC-(\d+)$/.exec(c.id || '');
    if (!match) return max;
    return Math.max(max, Number(match[1]));
  }, 1000);
  return `UC-${maxNum + 1}`;
}

/**
 * Filters timeline items so non-confidential teams never see sensitive clinical details.
 * - The originating confidential team sees full details + confidentialDetail.
 * - Student sees their own general timeline updates (session scheduled, etc.), never internal clinical notes.
 * - Other staff teams & Admin see a privacy-protected summary when an entry is confidential.
 */
export function getVisibleTimelineEntries(timeline = [], viewerRole = 'Student') {
  return timeline.map((entry) => {
    const isSensitiveEntry =
      entry.isSensitiveCounselling || isConfidentialTeam(entry.actorTeam);

    if (!isSensitiveEntry) {
      return { ...entry, isRedacted: false };
    }

    if (viewerRole === entry.actorTeam) {
      return { ...entry, isRedacted: false, showConfidentialDetail: true };
    }

    if (viewerRole === 'Student') {
      return {
        ...entry,
        confidentialDetail: undefined,
        isRedacted: false,
      };
    }

    return {
      ...entry,
      title: `${entry.actorTeam} (${entry.status || 'Update'})`,
      note: `Confidential update — clinical details restricted to ${entry.actorTeam}.`,
      confidentialDetail: undefined,
      isRedacted: true,
    };
  });
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function computeAdminMetrics(cases) {
  const totalCases = cases.length;
  const openCases = cases.filter((c) => c.overallStatus !== 'Resolved').length;
  const resolvedCases = cases.filter((c) => c.overallStatus === 'Resolved');
  const multiDeptCases = cases.filter((c) => (c.tasks?.length || 0) > 1).length;

  let avgResolutionHours = 0;
  if (resolvedCases.length > 0) {
    const totalHours = resolvedCases.reduce((sum, c) => {
      const start = new Date(c.createdAt).getTime();
      const end = new Date(c.resolvedAt || c.updatedAt).getTime();
      const diffHrs = Math.max(1, (end - start) / (1000 * 60 * 60));
      return sum + diffHrs;
    }, 0);
    avgResolutionHours = Math.round(totalHours / resolvedCases.length);
  }

  const departmentCounts = CATEGORIES.map((cat) => {
    const matchingTasks = cases.flatMap((c) =>
      c.tasks.filter((t) => t.team === cat.team)
    );
    return {
      department: cat.shortName,
      fullTeam: cat.team,
      total: matchingTasks.length,
      active: matchingTasks.filter((t) => t.status !== 'Resolved').length,
      resolved: matchingTasks.filter((t) => t.status === 'Resolved').length,
    };
  });

  const statusBreakdown = {
    Submitted: cases.filter((c) => c.overallStatus === 'Submitted').length,
    Assigned: cases.filter((c) => c.overallStatus === 'Assigned').length,
    'In Progress': cases.filter((c) => c.overallStatus === 'In Progress').length,
    Resolved: resolvedCases.length,
  };

  return {
    totalCases,
    openCases,
    resolvedCount: resolvedCases.length,
    multiDeptCases,
    totalDepartments: CATEGORIES.length,
    avgResolutionHours,
    departmentCounts,
    statusBreakdown,
  };
}
