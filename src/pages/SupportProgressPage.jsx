import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useUniConnect } from '../context/UniConnectContext';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge';
import { Timeline } from '../components/Timeline';
import {
  computeCaseProgress,
  formatDate,
  getPlainLanguageNextStep,
} from '../utils/caseHelpers';

export function SupportProgressPage() {
  const { caseId } = useParams();
  const { currentUser, studentCases } = useUniConnect();

  if (!currentUser) return null;

  const caseItem = studentCases.find((c) => c.id === caseId);

  if (!caseItem) {
    return (
      <div className="page-shell progress-page mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xs">
          <ShieldAlert className="mx-auto h-10 w-10 text-slate-400" />
          <h1 className="mt-3 font-display text-xl font-bold text-slate-900">
            Case not found
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            We couldn’t find case <span className="font-mono font-semibold">{caseId}</span>{' '}
            under {currentUser.name}’s account.
          </p>
          <Link
            to="/dashboard"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0f2942] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Cases
          </Link>
        </div>
      </div>
    );
  }

  const progress = computeCaseProgress(caseItem);
  const resolvedTasks = caseItem.tasks.filter((t) => t.status === 'Resolved').length;
  const followUps = caseItem.followUps || [];
  const hasScheduledFollowUp = followUps.some((f) => f.status === 'Scheduled');
  const allFollowUpsDone =
    followUps.length > 0 && followUps.every((f) => f.status === 'Completed');

  return (
    <div className="page-shell progress-page mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to={`/dashboard?case=${caseItem.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f2942]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Unified Case Dashboard
      </Link>

      {/* Progress Overview Card */}
      <section className="progress-overview mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-[#0f2942] px-3 py-1 font-mono text-sm font-bold text-white">
                {caseItem.id}
              </span>
              <StatusBadge status={caseItem.overallStatus} />
              <UrgencyBadge urgency={caseItem.priority || caseItem.urgency} />
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900">
              Support Progress
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Unified timeline across {caseItem.tasks.length} connected departments for{' '}
              <span className="font-semibold text-slate-800">{currentUser.name}</span>{' '}
              • Submitted {formatDate(caseItem.createdAt)}
            </p>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-right">
            <div className="flex items-center justify-end gap-1.5 text-xs font-semibold text-teal-800">
              <Clock className="h-3.5 w-3.5" />
              <span>Estimated Resolution</span>
            </div>
            <p className="mt-0.5 text-sm font-bold text-[#0f2942]">
              {caseItem.estimatedResolutionText}
            </p>
          </div>
        </div>

        {/* Dedicated Case Coordinator + Next Expected Update */}
        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-[#0f2942]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
            What Happens Next
          </p>
          <p className="mt-1 font-medium leading-relaxed">
            {getPlainLanguageNextStep(caseItem)}
          </p>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {caseItem.coordinator && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
              <UserCheck className="h-4 w-4 shrink-0 text-[#0f2942]" />
              <span>
                Dedicated Coordinator: <strong>{caseItem.coordinator}</strong>
                {caseItem.coordinatorTeam ? ` (${caseItem.coordinatorTeam})` : ''}
              </span>
            </div>
          )}

          {caseItem.nextExpectedUpdate && caseItem.overallStatus !== 'Resolved' && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                caseItem.nextExpectedUpdate.isDelayed
                  ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                  : 'border-blue-200 bg-blue-50/60 text-[#0f2942]'
              }`}
            >
              {caseItem.nextExpectedUpdate.isDelayed ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              ) : (
                <Clock className="h-4 w-4 shrink-0 text-blue-700" />
              )}
              <span>
                Next update from <strong>{caseItem.nextExpectedUpdate.department}</strong>{' '}
                expected by <strong>{formatDate(caseItem.nextExpectedUpdate.expectedBy)}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Visual Progress Bar */}
        <div className="mt-5 rounded-2xl bg-slate-50 p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Resolution Progress ({resolvedTasks} of {caseItem.tasks.length} departments resolved)
            </span>
            <span className="font-bold text-teal-700">{progress}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0f2942] to-teal-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Student Progress Tracker Checklist (Feature #6) */}
          <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {caseItem.id} — Support Request Checklist
            </p>
            <ol className="journey-rail space-y-1.5 text-xs" aria-label={`${caseItem.id} support request progress`}>
              <li className="flex items-center gap-2 font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Concern Submitted</span>
              </li>
              {caseItem.tasks.map((task) => {
                const isDone = task.status === 'Resolved';
                const isPending = task.status === 'In Progress' || task.status === 'Assigned';
                return (
                  <li key={task.id} className="flex items-center gap-2">
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : isPending ? (
                      <Clock className="h-4 w-4 text-teal-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400" />
                    )}
                    <span
                      className={
                        isDone
                          ? 'font-medium text-emerald-800'
                          : 'font-medium text-slate-800'
                      }
                    >
                      {task.team} — {task.status} ({task.owner})
                    </span>
                  </li>
                );
              })}
              <li className="flex items-center gap-2 text-slate-600">
                {allFollowUpsDone ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : hasScheduledFollowUp ? (
                  <Clock className="h-4 w-4 text-blue-600" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-400" />
                )}
                <span>
                  {allFollowUpsDone
                    ? 'Follow-up Completed'
                    : hasScheduledFollowUp
                    ? 'Follow-up Scheduled'
                    : 'Follow-up'}
                </span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Chronological Case History */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Case History & Activity Timeline
          </h2>
          <p className="text-xs text-slate-500">
            Chronological record of submissions, assignments, referrals, updates, and
            follow-ups across all departments.
          </p>
        </div>

        <Timeline entries={caseItem.timeline} viewerRole="Student" />
      </section>
    </div>
  );
}
