import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  CATEGORIES,
  INITIAL_CASES,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';
import {
  autoAssignEmployee,
  computeEstimatedResolution,
  computeOverallStatus,
  getNextCaseId,
  isConfidentialTeam,
} from '../utils/caseHelpers';

const STORAGE_KEYS = {
  USER: 'uniconnect_current_user',
  ROLE: 'uniconnect_active_role',
  CASES: 'uniconnect_cases_v2',
  NOTIFICATIONS: 'uniconnect_notifications_v2',
};

const UniConnectContext = createContext(null);

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function UniConnectProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() =>
    loadFromStorage(STORAGE_KEYS.USER, null)
  );
  const [activeRole, setActiveRole] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ROLE, 'Student')
  );
  const [cases, setCases] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CASES, INITIAL_CASES)
  );
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS)
  );
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLE, JSON.stringify(activeRole));
    } catch {
      // ignore
    }
  }, [activeRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(cases));
    } catch {
      // ignore
    }
  }, [cases]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(notifications)
      );
    } catch {
      // ignore
    }
  }, [notifications]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', title = 'Status Update') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const signInStudent = useCallback(
    ({ name, id, program }) => {
      const trimmedName = name.trim();
      const trimmedId = id.trim().toUpperCase();
      const userObj = {
        id: trimmedId,
        name: trimmedName,
        program: (program || '').trim() || 'Undergraduate Studies',
      };
      setCurrentUser(userObj);
      setActiveRole('Student');
      addToast(`Signed in as ${userObj.name} (${userObj.id})`, 'success', 'Welcome');
      return userObj;
    },
    [addToast]
  );

  const signOut = useCallback(() => {
    setCurrentUser(null);
    setActiveRole('Student');
  }, []);

  const switchRole = useCallback(
    (newRole) => {
      setActiveRole(newRole);
      addToast(`Switched view to ${newRole}`, 'info', 'Role Switched');
    },
    [addToast]
  );

  const submitConcern = useCallback(
    ({ categories, description, urgency }) => {
      if (!currentUser) return null;

      const now = new Date().toISOString();
      const caseId = getNextCaseId(cases);

      const tasks = categories.map((categoryName, idx) => {
        const meta = CATEGORIES.find((c) => c.id === categoryName);
        const teamName = meta ? meta.team : categoryName;
        const assignment = autoAssignEmployee(teamName, cases);
        return {
          id: `${caseId}-task-${idx + 1}`,
          category: categoryName,
          team: teamName,
          owner: assignment.owner,
          ownerRole: assignment.ownerRole,
          status: 'Assigned',
          estimatedHours: meta ? meta.estimatedHours : 48,
          lastUpdate: `Auto-assigned to ${assignment.owner} (${assignment.ownerRole}) based on lowest active workload (${assignment.activeLoad} open).`,
          confidentialNotes: meta?.isConfidential
            ? `Initial confidential intake pending review by ${assignment.owner}.`
            : undefined,
          updatedAt: now,
        };
      });

      const leadTask = tasks[0];
      const coordinator = leadTask
        ? `${leadTask.owner} (${leadTask.team})`
        : 'UniConnect Triage Desk';

      const overallStatus = computeOverallStatus(tasks);
      const teamNames = tasks.map((t) => t.team).join(', ');

      const newCase = {
        id: caseId,
        studentId: currentUser.id,
        studentName: currentUser.name,
        studentProgram: currentUser.program,
        coordinator,
        categories,
        description: description.trim(),
        urgency,
        overallStatus,
        createdAt: now,
        updatedAt: now,
        resolvedAt: null,
        estimatedResolutionText: computeEstimatedResolution(categories, urgency, tasks),
        tasks,
        timeline: [
          {
            id: `tl-${Date.now()}-1`,
            timestamp: now,
            actorTeam: 'Student',
            actorName: currentUser.name,
            title: 'Case created (told story once)',
            note: `Submitted ${categories.length} connected ${
              categories.length === 1 ? 'concern' : 'concerns'
            }: ${categories.join(', ')}.`,
            status: 'Submitted',
            isSensitiveCounselling: false,
          },
          {
            id: `tl-${Date.now()}-2`,
            timestamp: new Date(Date.now() + 1000).toISOString(),
            actorTeam: 'System',
            actorName: 'UniConnect Automation',
            title: `Parallel routing across ${tasks.length} of ${CATEGORIES.length} departments`,
            note: `Assigned simultaneously to ${teamNames} under Case ${caseId}. Lead Coordinator: ${coordinator}.`,
            status: 'Assigned',
            isSensitiveCounselling: false,
          },
        ],
      };

      setCases((prev) => [newCase, ...prev]);

      const newNotif = {
        id: `notif-${Date.now()}`,
        studentId: currentUser.id,
        caseId,
        message: `Case ${caseId} created and routed to ${teamNames}.`,
        timestamp: now,
        read: false,
      };
      setNotifications((prev) => [newNotif, ...prev]);

      addToast(
        `Case ${caseId} routed simultaneously to ${tasks.length} ${
          tasks.length === 1 ? 'department' : 'departments'
        }.`,
        'success',
        'Case Created'
      );

      return newCase;
    },
    [cases, currentUser, addToast]
  );

  const updateDepartmentTask = useCallback(
    ({ caseId, taskId, newStatus, actionNote, confidentialNote, ownerName, actorRole }) => {
      const now = new Date().toISOString();
      let updatedStudentId = null;
      let teamLabel = actorRole;
      let previousStatus = '';

      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          updatedStudentId = c.studentId;

          const updatedTasks = c.tasks.map((task) => {
            if (task.id !== taskId) return task;
            teamLabel = task.team;
            previousStatus = task.status;
            const trimmedNote = (actionNote || '').trim();
            return {
              ...task,
              status: newStatus,
              owner: (ownerName || '').trim() || task.owner,
              lastUpdate:
                trimmedNote ||
                (newStatus !== task.status
                  ? `Status updated to ${newStatus}.`
                  : task.lastUpdate),
              confidentialNotes:
                isConfidentialTeam(task.team) && confidentialNote !== undefined
                  ? confidentialNote
                  : task.confidentialNotes,
              updatedAt: now,
            };
          });

          const newOverall = computeOverallStatus(updatedTasks);
          const isSensitive = isConfidentialTeam(teamLabel);
          const statusChanged = previousStatus !== newStatus;
          const trimmedAction = (actionNote || '').trim();

          const timelineTitle = statusChanged
            ? `${teamLabel} updated status to ${newStatus}`
            : `${teamLabel} added a case update`;

          const newTimelineEntry = {
            id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            actorTeam: teamLabel,
            actorName: (ownerName || '').trim() || teamLabel,
            title: timelineTitle,
            note: trimmedAction || `Task status set to ${newStatus}.`,
            confidentialDetail:
              isSensitive && (confidentialNote || '').trim()
                ? confidentialNote.trim()
                : undefined,
            status: newStatus,
            isSensitiveCounselling: isSensitive,
          };

          return {
            ...c,
            tasks: updatedTasks,
            overallStatus: newOverall,
            updatedAt: now,
            resolvedAt: newOverall === 'Resolved' ? now : null,
            estimatedResolutionText: computeEstimatedResolution(
              c.categories,
              c.urgency,
              updatedTasks
            ),
            timeline: [...c.timeline, newTimelineEntry],
          };
        })
      );

      if (updatedStudentId) {
        const cleanNote = (actionNote || '').trim();
        const notifMsg = cleanNote
          ? `${caseId} (${teamLabel}): ${newStatus} — ${cleanNote}`
          : `${caseId}: ${teamLabel} updated status to ${newStatus}.`;

        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            studentId: updatedStudentId,
            caseId,
            message: notifMsg,
            timestamp: now,
            read: false,
          },
          ...prev,
        ]);
      }

      addToast(
        `${caseId} — ${teamLabel} marked as ${newStatus}.`,
        newStatus === 'Resolved' ? 'success' : 'info',
        'Case Updated'
      );
    },
    [addToast]
  );

  const loopInDepartment = useCallback(
    ({ caseId, departmentId, reason, actorRole }) => {
      const meta = CATEGORIES.find((c) => c.id === departmentId);
      if (!meta) return;

      const now = new Date().toISOString();
      let targetStudentId = null;
      let added = false;

      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          if (c.tasks.some((t) => t.team === meta.team)) {
            return c;
          }
          targetStudentId = c.studentId;
          added = true;

          const assignment = autoAssignEmployee(meta.team, prev);
          const newTask = {
            id: `${caseId}-task-${Date.now()}`,
            category: meta.id,
            team: meta.team,
            owner: assignment.owner,
            ownerRole: assignment.ownerRole,
            status: 'Assigned',
            estimatedHours: meta.estimatedHours,
            lastUpdate:
              (reason || '').trim() ||
              `Looped in by ${actorRole} and auto-assigned to ${assignment.owner} (${assignment.ownerRole}).`,
            confidentialNotes: meta.isConfidential
              ? `Warm internal referral from ${actorRole}.`
              : undefined,
            updatedAt: now,
          };

          const updatedTasks = [...c.tasks, newTask];
          const updatedCategories = [...c.categories, meta.id];
          const newOverall = computeOverallStatus(updatedTasks);

          const timelineEntry = {
            id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            actorTeam: actorRole,
            actorName: actorRole,
            title: `Looped in ${meta.team}`,
            note:
              (reason || '').trim() ||
              `${actorRole} connected ${meta.team} to Case ${caseId} so the student does not have to repeat their story.`,
            status: 'Assigned',
            isSensitiveCounselling: false,
          };

          return {
            ...c,
            categories: updatedCategories,
            tasks: updatedTasks,
            overallStatus: newOverall,
            updatedAt: now,
            resolvedAt: null,
            estimatedResolutionText: computeEstimatedResolution(
              updatedCategories,
              c.urgency,
              updatedTasks
            ),
            timeline: [...c.timeline, timelineEntry],
          };
        })
      );

      if (added && targetStudentId) {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            studentId: targetStudentId,
            caseId,
            message: `${caseId}: ${actorRole} connected ${meta.team} to your case—no repeat explanation needed.`,
            timestamp: now,
            read: false,
          },
          ...prev,
        ]);

        addToast(
          `${meta.team} looped into ${caseId}.`,
          'success',
          'Warm Referral Added'
        );
      }
    },
    [addToast]
  );

  const markNotificationsRead = useCallback((studentId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.studentId === studentId ? { ...n, read: true } : n))
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setCases(INITIAL_CASES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentUser(null);
    setActiveRole('Student');
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(INITIAL_CASES));
    localStorage.setItem(
      STORAGE_KEYS.NOTIFICATIONS,
      JSON.stringify(INITIAL_NOTIFICATIONS)
    );
    addToast('Demo data restored to initial state.', 'info', 'Reset Complete');
  }, [addToast]);

  const studentCases = currentUser
    ? cases.filter((c) => c.studentId === currentUser.id)
    : [];

  const studentNotifications = currentUser
    ? notifications.filter((n) => n.studentId === currentUser.id)
    : [];

  const value = {
    currentUser,
    activeRole,
    cases,
    studentCases,
    notifications,
    studentNotifications,
    toasts,
    signInStudent,
    signOut,
    switchRole,
    submitConcern,
    updateDepartmentTask,
    loopInDepartment,
    markNotificationsRead,
    dismissToast,
    addToast,
    resetDemoData,
  };

  return (
    <UniConnectContext.Provider value={value}>
      {children}
    </UniConnectContext.Provider>
  );
}

export function useUniConnect() {
  const ctx = useContext(UniConnectContext);
  if (!ctx) {
    throw new Error('useUniConnect must be used inside UniConnectProvider');
  }
  return ctx;
}
