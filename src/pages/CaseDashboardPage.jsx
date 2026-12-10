import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FilePlus2,
  FolderOpen,
  Info,
  RotateCcw,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { useUniConnect } from '../context/UniConnectContext';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge';
import { computeCaseProgress, formatDate, formatDateTime } from '../utils/caseHelpers';

export function CaseDashboardPage() {
  const {
    currentUser,
    studentCases,
    submitStudentFeedback,
    reopenCaseForAssistance,
  } = useUniConnect();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCaseId = searchParams.get('case');

  const [selectedCaseId, setSelectedCaseId] = useState(
    requestedCaseId || studentCases[0]?.id || null
  );

  // Student Feedback State (Feature #11)
  const [rating, setRating] = useState(5);
  const [addressed, setAddressed] = useState('Yes');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [showReopenBox, setShowReopenBox] = useState(false);

  useEffect(() => {
    if (requestedCaseId && studentCases.some((c) => c.id === requestedCaseId)) {
      setSelectedCaseId(requestedCaseId);
    } else if (
      studentCases.length > 0 &&
      !studentCases.some((c) => c.id === selectedCaseId)
    ) {
      setSelectedCaseId(studentCases[0].id);
    }
  }, [requestedCaseId, studentCases, selectedCaseId]);

  if (!currentUser) return null;

  const activeCase =
    studentCases.find((c) => c.id === selectedCaseId) || studentCases[0] || null;

  const handleSelectCase = (id) => {
    setSelectedCaseId(id);
    setSearchParams({ case: id });
    setShowReopenBox(false);
  };

  const resolvedTaskCount = activeCase
    ? activeCase.tasks.filter((t) => t.status === 'Resolved').length
    : 0;

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!activeCase) return;
    submitStudentFeedback({
      caseId: activeCase.id,
      rating,
      addressed,
      comment: feedbackComment,
    });
    setFeedbackComment('');
  };

  const handleReopen = (e) => {
    e.preventDefault();
    if (!activeCase) return;
    reopenCaseForAssistance({
      caseId: activeCase.id,
      reason: reopenReason,
      actorRole: 'Student',
      actorName: currentUser.name,
    });
    setReopenReason('');
    setShowReopenBox(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Unified Case Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Viewing support cases for{' '}
            <span className="font-semibold text-slate-800">{currentUser.name}</span>{' '}
            ({currentUser.id})
          </p>
        </div>

        <Link
          to="/submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f2942] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#163a5f]"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Support Request</span>
        </Link>
      </div>

      {/* "No need to repeat your story" info banner */}
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-teal-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
        <div>
          <p className="text-sm font-semibold">No need to repeat your story</p>
          <p className="mt-0.5 text-xs leading-relaxed text-teal-800">
            Your single concern is connected across all {activeCase?.tasks.length || ''}{' '}
            assigned university departments on one shared case—so every team sees the
            relevant context without you visiting separate offices.
          </p>
        </div>
      </div>

      {/* Empty State */}
      {studentCases.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-2xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <FolderOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            No support cases yet for {currentUser.name}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            When you submit a concern, UniConnect creates a single Case ID and
            automatically connects the right university teams for you.
          </p>
          <Link
            to="/submit"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <FilePlus2 className="h-4 w-4" />
            Get Support Now
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Case Selector Sidebar */}
          {studentCases.length > 1 && (
            <aside className="space-y-3 lg:col-span-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Cases ({studentCases.length})
              </h2>
              <div className="space-y-2.5">
                {studentCases.map((c) => {
                  const isActive = activeCase?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCase(c.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all ${
                        isActive
                          ? 'border-[#0f2942] bg-white shadow-sm ring-2 ring-[#0f2942]/10'
                          : 'border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-[#0f2942]">
                          {c.id}
                        </span>
                        <StatusBadge status={c.overallStatus} size="sm" />
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                        {c.description}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{c.tasks.length} departments</span>
                        <span>{formatDate(c.createdAt)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Active Case Details */}
          {activeCase && (
            <div
              className={
                studentCases.length > 1
                  ? 'lg:col-span-8 space-y-6'
                  : 'lg:col-span-12 space-y-6'
              }
            >
              {/* Summary Header Card */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-lg bg-[#0f2942] px-2.5 py-1 font-mono text-sm font-bold text-white">
                        {activeCase.id}
                      </span>
                      <StatusBadge status={activeCase.overallStatus} />
                      <UrgencyBadge urgency={activeCase.priority || activeCase.urgency} />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Submitted {formatDate(activeCase.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                        Parallel routing across {activeCase.tasks.length} of 12 departments
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/progress/${activeCase.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-teal-700"
                  >
                    <Activity className="h-4 w-4" />
                    <span>Support Progress & Timeline</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Next Expected Update Banner (Feature #7) */}
                {activeCase.nextExpectedUpdate && activeCase.overallStatus !== 'Resolved' && (
                  <div
                    className={`mt-4 flex items-start gap-3 rounded-2xl border p-3.5 text-xs ${
                      activeCase.nextExpectedUpdate.isDelayed
                        ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                        : 'border-blue-200 bg-blue-50/60 text-[#0f2942]'
                    }`}
                  >
                    {activeCase.nextExpectedUpdate.isDelayed ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                    )}
                    <div>
                      <p className="font-semibold">
                        Your next update from {activeCase.nextExpectedUpdate.department} is
                        expected by {formatDate(activeCase.nextExpectedUpdate.expectedBy)}
                        {activeCase.nextExpectedUpdate.isDelayed && ' (Delayed — updated)'}
                      </p>
                      <p className="mt-0.5 opacity-85">
                        {activeCase.nextExpectedUpdate.note}
                      </p>
                    </div>
                  </div>
                )}

                {/* Student's 3 Core Questions Answered At a Glance */}
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <UserCheck className="h-3.5 w-3.5 text-[#0f2942]" />
                      <span>Handled By Whom?</span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900">
                      Coordinator: {activeCase.coordinator || activeCase.tasks[0]?.owner}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {activeCase.tasks.length} dedicated department{' '}
                      {activeCase.tasks.length === 1 ? 'specialist' : 'specialists'} assigned
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      <span>How Much Time?</span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900">
                      {activeCase.estimatedResolutionText}
                    </p>
                    <p className="mt-0.5 text-[11px] text-teal-700">
                      Parallel routing (vs. 3-week sequential wait)
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Will It Be Resolved?</span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900">
                      {activeCase.overallStatus} ({computeCaseProgress(activeCase)}%)
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {resolvedTaskCount} of {activeCase.tasks.length} departments resolved
                    </p>
                  </div>
                </div>

                {/* Progress Bar Preview */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      Overall Case Completion
                    </span>
                    <span className="font-bold text-teal-700">
                      {computeCaseProgress(activeCase)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0f2942] to-teal-500 transition-all duration-500"
                      style={{ width: `${computeCaseProgress(activeCase)}%` }}
                    />
                  </div>
                </div>

                {/* Original Story (Shown Once) */}
                <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Your Original Description (Shared Once Across Assigned Departments)
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {activeCase.description}
                  </p>
                </div>
              </div>

              {/* Department Cards */}
              <div>
                <h2 className="mb-3 font-display text-base font-semibold text-slate-900">
                  Assigned Support Teams ({activeCase.tasks.length})
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {activeCase.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                              Est. {task.estimatedHours || 24}h response
                            </span>
                            <h3 className="mt-0.5 font-display text-base font-semibold text-slate-900">
                              {task.team}
                            </h3>
                          </div>
                          <StatusBadge status={task.status} size="sm" />
                        </div>

                        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
                          <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            Handled by:{' '}
                            <strong className="font-medium text-slate-800">
                              {task.owner}
                            </strong>
                            {task.ownerRole ? ` (${task.ownerRole})` : ''}
                          </span>
                        </div>

                        <div className="mt-3 rounded-xl bg-slate-50 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Latest Update
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">
                            {task.lastUpdate}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-[11px] text-slate-400">
                        Updated {formatDateTime(task.updatedAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Follow-Ups Scheduled (Feature #15) */}
              {(activeCase.followUps || []).length > 0 && (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Scheduled Follow-Ups ({activeCase.followUps.length})
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {activeCase.followUps.map((fu) => (
                      <div
                        key={fu.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {fu.assignedTeam} • {formatDate(fu.scheduledDate)}
                          </p>
                          <p className="mt-0.5 text-slate-600">{fu.note}</p>
                          {fu.outcome && (
                            <p className="mt-1 font-medium text-emerald-700">
                              Outcome: {fu.outcome}
                            </p>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            fu.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {fu.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Student Feedback System (Feature #11) when Resolved */}
              {activeCase.overallStatus === 'Resolved' && (
                <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        How was your support experience?
                      </h2>
                      <p className="text-xs text-slate-500">
                        Your feedback helps our 12 university teams improve response
                        speed and care.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowReopenBox((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Request Further Assistance
                    </button>
                  </div>

                  {showReopenBox && (
                    <form
                      onSubmit={handleReopen}
                      className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-2.5"
                    >
                      <label
                        htmlFor="reopen-reason-input"
                        className="block text-xs font-semibold text-amber-900"
                      >
                        What additional help do you need on {activeCase.id}?
                      </label>
                      <textarea
                        id="reopen-reason-input"
                        rows={2}
                        value={reopenReason}
                        onChange={(e) => setReopenReason(e.target.value)}
                        placeholder="Describe what still needs follow-up..."
                        className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs text-slate-800"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163a5f]"
                      >
                        Reopen Case & Notify Coordinator
                      </button>
                    </form>
                  )}

                  {activeCase.feedback ? (
                    <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900">
                      <p className="font-semibold">
                        Feedback Submitted: {activeCase.feedback.rating}/5 Stars •
                        Concern Addressed: {activeCase.feedback.addressed}
                      </p>
                      {activeCase.feedback.comment && (
                        <p className="mt-1 italic">“{activeCase.feedback.comment}”</p>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-3">
                      <div className="flex flex-wrap items-center gap-4">
                        <div>
                          <span className="mb-1 block text-xs font-semibold text-slate-700">
                            Rating
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setRating(num)}
                                aria-label={`Rate ${num} stars`}
                                className="rounded-lg p-1 hover:bg-slate-100"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    num <= rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="feedback-addressed"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                          >
                            Was your concern addressed?
                          </label>
                          <select
                            id="feedback-addressed"
                            value={addressed}
                            onChange={(e) => setAddressed(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
                          >
                            <option value="Yes">Yes, completely</option>
                            <option value="Partially">Partially</option>
                            <option value="No">No, still need help</option>
                          </select>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={feedbackComment}
                        onChange={(e) => setFeedbackComment(e.target.value)}
                        placeholder="Share optional comments about your support experience..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs text-slate-800"
                      />

                      <button
                        type="submit"
                        className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        Submit Feedback
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
