import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle2, ShieldAlert, UserCheck } from 'lucide-react';
import { useUniConnect } from '../context/UniConnectContext';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge';
import { Timeline } from '../components/Timeline';
import { computeCaseProgress, formatDate } from '../utils/caseHelpers';

export function SupportProgressPage() {
  const { caseId } = useParams();
  const { currentUser, studentCases } = useUniConnect();

  if (!currentUser) return null;

  const caseItem = studentCases.find((c) => c.id === caseId);

  if (!caseItem) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to={`/dashboard?case=${caseItem.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f2942]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Unified Case Dashboard
      </Link>

      {/* Progress Overview Card */}
      <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-[#0f2942] px-3 py-1 font-mono text-sm font-bold text-white">
                {caseItem.id}
              </span>
              <StatusBadge status={caseItem.overallStatus} />
              <UrgencyBadge urgency={caseItem.urgency} />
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

        {/* Lead Coordinator strip */}
        {caseItem.coordinator && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            <UserCheck className="h-4 w-4 text-[#0f2942]" />
            <span>
              Primary Coordinator: <strong>{caseItem.coordinator}</strong>
            </span>
          </div>
        )}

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
          <div className="mt-3 grid grid-cols-4 text-[11px] font-medium text-slate-500">
            <span>Submitted</span>
            <span className="text-center">Assigned</span>
            <span className="text-center">In Progress</span>
            <span className="text-right inline-flex items-center justify-end gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              Resolved
            </span>
          </div>
        </div>

        {/* Department Pills with Owners */}
        <div className="mt-5 flex flex-wrap gap-2">
          {caseItem.tasks.map((task) => (
            <div
              key={task.id}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            >
              <span className="font-semibold text-slate-800">{task.team}</span>
              <span className="text-slate-400">({task.owner})</span>
              <StatusBadge status={task.status} size="sm" />
            </div>
          ))}
        </div>
      </section>

      {/* Vertical Timeline */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Cross-Department Activity Timeline
          </h2>
          <p className="text-xs text-slate-500">
            Every update made by any assigned support department appears here in real time.
          </p>
        </div>

        <Timeline entries={caseItem.timeline} viewerRole="Student" />
      </section>
    </div>
  );
}
