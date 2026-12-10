import { CATEGORIES } from '../data/mockData';

const CONFIDENTIAL_TEAMS = new Set(
  CATEGORIES.filter((c) => c.isConfidential).map((c) => c.team)
);

export function isConfidentialTeam(teamName) {
  return CONFIDENTIAL_TEAMS.has(teamName);
}

/**
 * Smart Case Priority (Feature #1):
 * Analyzes selected concern categories, student urgency, and text signals
 * to suggest Low, Medium, or High priority with a transparent explanation.
 */
export function computeSmartPriority(categories = [], urgency = 'Medium', description = '') {
  const count = categories.length;
  const hasClinicalOrCrisis = categories.some((c) => isConfidentialTeam(c));
  const textLower = (description || '').toLowerCase();
  const hasHighRiskKeywords =
    /crisis|insomnia|burnout|emergency|evict|unable to pay|severe|depress|panic|anxiety|missed/.test(
      textLower
    );

  if (
    urgency === 'High' ||
    count >= 3 ||
    (count >= 2 && hasClinicalOrCrisis) ||
    (hasClinicalOrCrisis && hasHighRiskKeywords)
  ) {
    const reasons = [];
    if (count >= 3) reasons.push(`${count} interconnected departments`);
    if (hasClinicalOrCrisis) reasons.push('wellbeing/safeguarding need');
    if (urgency === 'High' || hasHighRiskKeywords) reasons.push('urgent impact signals');
    return {
      priority: 'High',
      reason: `Suggested High Priority (${reasons.join(', ') || 'elevated urgency'}).`,
    };
  }

  if (urgency === 'Medium' || count === 2 || hasClinicalOrCrisis) {
    return {
      priority: 'Medium',
      reason: 'Suggested Medium Priority (multi-area or time-sensitive coordination).',
    };
  }

  return {
    priority: 'Low',
    reason: 'Suggested Low Priority (single standard support inquiry).',
  };
}

/**
 * Smart Staff Assignment (Feature #2):
 * Automatically assigns the specialist working in `teamName` who currently has
 * the fewest active (non-resolved) tasks across all existing cases.
 */
export function autoAssignEmployee(teamName, cases = []) {
  const deptMeta = CATEGORIES.find((c) => c.team === teamName || c.id === teamName);
  const roster = deptMeta?.employees || [
    { name: deptMeta?.defaultOwner || 'Support Specialist', role: 'Case Specialist' },
  ];

  const activeCounts = new Map(roster.map((emp) => [emp.name, 0]));
  cases.forEach((c) => {
    (c.tasks || []).forEach((task) => {
      if (task.team === teamName && task.status !== 'Resolved') {
        activeCounts.set(task.owner, (activeCounts.get(task.owner) || 0) + 1);
      }
    });
  });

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

  const multiplier = urgency === 'High' ? 0.75 : 1;
  const adjusted = Math.max(12, Math.round(maxHours * multiplier));

  if (adjusted <= 24) return 'Within 24 hours';
  const days = Math.ceil(adjusted / 24);
  return `${days}–${days + 1} business days`;
}

export function computeDefaultNextUpdate(tasks = [], createdAt = new Date().toISOString()) {
  const openTasks = tasks.filter((t) => t.status !== 'Resolved');
  const nextTask = openTasks[0] || tasks[0];
  const baseDate = new Date(createdAt);
  baseDate.setDate(baseDate.getDate() + 2);
  return {
    expectedBy: baseDate.toISOString().slice(0, 10),
    department: nextTask?.team || 'Support Team',
    note: nextTask
      ? `Initial assessment & next action update from ${nextTask.team}.`
      : 'Case update scheduled.',
    isDelayed: false,
  };
}

export function getNextCaseId(cases) {
  const maxNum = cases.reduce((max, c) => {
    const match = /^UC-(\d+)$/.exec(c.id || '');
    if (!match) return max;
    return Math.max(max, Number(match[1]));
  }, 1000);
  return `UC-${maxNum + 1}`;
}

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

/**
 * Department Performance Analytics & Bottleneck Detection (Features #9, #10, #12)
 */
export function computeAdminMetrics(cases) {
  const totalCases = cases.length;
  const openCases = cases.filter((c) => c.overallStatus !== 'Resolved').length;
  const resolvedCases = cases.filter((c) => c.overallStatus === 'Resolved');
  const multiDeptCases = cases.filter((c) => (c.tasks?.length || 0) > 1).length;
  const highPriorityOpen = cases.filter(
    (c) => (c.priority || c.urgency) === 'High' && c.overallStatus !== 'Resolved'
  ).length;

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

  const allResponses = cases
    .flatMap((c) => c.tasks || [])
    .map((t) => t.firstResponseHours)
    .filter((h) => typeof h === 'number');
  const avgResponseHours =
    allResponses.length > 0
      ? Math.round(allResponses.reduce((a, b) => a + b, 0) / allResponses.length)
      : 0;

  const departmentCounts = CATEGORIES.map((cat) => {
    const matchingEntries = cases.flatMap((c) =>
      (c.tasks || [])
        .filter((t) => t.team === cat.team)
        .map((t) => ({ caseItem: c, task: t }))
    );
    const total = matchingEntries.length;
    const active = matchingEntries.filter((e) => e.task.status !== 'Resolved').length;
    const resolved = matchingEntries.filter((e) => e.task.status === 'Resolved').length;
    const overdueCount = matchingEntries.filter(
      (e) => e.task.status !== 'Resolved' && e.task.escalated
    ).length;

    const respList = matchingEntries
      .map((e) => e.task.firstResponseHours)
      .filter((h) => typeof h === 'number');
    const deptAvgResponse =
      respList.length > 0
        ? Math.round(respList.reduce((a, b) => a + b, 0) / respList.length)
        : null;

    const resolvedTimes = matchingEntries
      .filter((e) => e.task.status === 'Resolved')
      .map((e) => {
        const start = new Date(e.caseItem.createdAt).getTime();
        const end = new Date(e.task.updatedAt).getTime();
        return Math.max(1, (end - start) / (1000 * 60 * 60));
      });
    const deptAvgResolution =
      resolvedTimes.length > 0
        ? Math.round(resolvedTimes.reduce((a, b) => a + b, 0) / resolvedTimes.length)
        : null;

    const isBottleneck = active >= 2 || overdueCount > 0;

    return {
      department: cat.shortName,
      fullTeam: cat.team,
      total,
      active,
      resolved,
      overdueCount,
      avgResponseHours: deptAvgResponse,
      avgResolutionHours: deptAvgResolution,
      isBottleneck,
    };
  });

  const bottlenecks = departmentCounts.filter((d) => d.isBottleneck);

  const escalatedTasks = cases.flatMap((c) =>
    (c.tasks || [])
      .filter((t) => t.status !== 'Resolved' && t.escalated)
      .map((t) => ({
        caseId: c.id,
        studentName: c.studentName,
        coordinator: c.coordinator,
        team: t.team,
        owner: t.owner,
        reason: t.escalationReason || 'Exceeded expected SLA response window.',
      }))
  );

  const statusBreakdown = {
    Submitted: cases.filter((c) => c.overallStatus === 'Submitted').length,
    Assigned: cases.filter((c) => c.overallStatus === 'Assigned').length,
    'In Progress': cases.filter((c) => c.overallStatus === 'In Progress').length,
    Resolved: resolvedCases.length,
  };

  const ratedCases = cases.filter((c) => c.feedback && c.feedback.rating);
  const avgSatisfaction =
    ratedCases.length > 0
      ? (
          ratedCases.reduce((sum, c) => sum + c.feedback.rating, 0) / ratedCases.length
        ).toFixed(1)
      : null;

  return {
    totalCases,
    openCases,
    resolvedCount: resolvedCases.length,
    multiDeptCases,
    highPriorityOpen,
    totalDepartments: CATEGORIES.length,
    avgResponseHours,
    avgResolutionHours,
    departmentCounts,
    bottlenecks,
    escalatedTasks,
    statusBreakdown,
    avgSatisfaction,
    ratedCount: ratedCases.length,
  };
}
