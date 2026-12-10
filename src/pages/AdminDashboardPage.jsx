import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  FolderKanban,
  Lock,
  Network,
  X,
} from 'lucide-react';
import { STATUS_OPTIONS } from '../data/mockData';
import { useUniConnect } from '../context/UniConnectContext';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge';
import { Timeline } from '../components/Timeline';
import {
  computeAdminMetrics,
  formatDate,
  isConfidentialTeam,
} from '../utils/caseHelpers';

export function AdminDashboardPage() {
  const { cases } = useUniConnect();
  const [statusFilter, setStatusFilter] = useState('All');
  const [inspectCaseId, setInspectCaseId] = useState(null);

  const metrics = useMemo(() => computeAdminMetrics(cases), [cases]);

  const filteredCases = useMemo(() => {
    if (statusFilter === 'All') return cases;
    return cases.filter((c) => c.overallStatus === statusFilter);
  }, [cases, statusFilter]);

  const inspectedCase = cases.find((c) => c.id === inspectCaseId) || null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2942]/10 px-3 py-1 text-xs font-semibold text-[#0f2942]">
          University Operations Overview • {metrics.totalDepartments} Connected Departments
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Joined-up case metrics across all 12 university support departments,
          resolution speed vs. the 3-week fragmented baseline, and unified oversight.
        </p>
      </div>

      {/* KPI Cards */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Unified Cases
            </span>
            <FolderKanban className="h-5 w-5 text-[#0f2942]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">
            {metrics.totalCases}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.openCases} active • {metrics.multiDeptCases} multi-department
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Resolved Cases
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">
            {metrics.resolvedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.totalCases > 0
              ? `${Math.round((metrics.resolvedCount / metrics.totalCases) * 100)}% completion rate`
              : 'No cases yet'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Avg. Resolution Time
            </span>
            <Clock className="h-5 w-5 text-teal-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">
            {metrics.avgResolutionHours > 0 ? `${metrics.avgResolutionHours}h` : '—'}
          </p>
          <p className="mt-1 text-xs text-teal-700 font-medium">
            Down from 3-week sequential wait
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Connected Depts
            </span>
            <Network className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">
            {metrics.totalDepartments}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.departmentCounts.reduce((sum, d) => sum + d.total, 0)} coordinated
            tasks
          </p>
        </div>
      </section>

      {/* Chart + Department Breakdown */}
      <section className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Cases per Department (All 12 Departments)
              </h2>
            </div>
            <span className="text-xs text-slate-500">Active vs. Resolved Tasks</span>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.departmentCounts}
                margin={{ top: 10, right: 12, left: -12, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="department"
                  interval={0}
                  angle={-32}
                  textAnchor="end"
                  height={65}
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="top" wrapperStyle={{ fontSize: '12px', paddingBottom: '8px' }} />
                <Bar
                  dataKey="active"
                  name="Active Tasks"
                  fill="#0f2942"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="resolved"
                  name="Resolved Tasks"
                  fill="#0d9488"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Status Breakdown
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Current unified case states across campus.
          </p>
          <div className="mt-5 space-y-4">
            {STATUS_OPTIONS.map((status) => {
              const count = metrics.statusBreakdown[status] ?? 0;
              const pct =
                metrics.totalCases > 0
                  ? Math.round((count / metrics.totalCases) * 100)
                  : 0;
              return (
                <div key={status}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <StatusBadge status={status} size="sm" />
                    <span className="font-semibold text-slate-700">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0f2942] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* All Cases Table */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              All Unified Cases
            </h2>
            <p className="text-xs text-slate-500">
              Click any case to inspect its cross-department timeline.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', ...STATUS_OPTIONS].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-[#0f2942] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Case ID</th>
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Connected Departments</th>
                <th className="py-3 pr-4">Priority</th>
                <th className="py-3 pr-4">Overall Status</th>
                <th className="py-3 pr-4">Submitted</th>
                <th className="py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCases.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4 font-mono text-xs font-bold text-[#0f2942]">
                    {c.id}
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="text-xs font-semibold text-slate-900">
                      {c.studentName}
                    </p>
                    <p className="text-[11px] text-slate-500">{c.studentId}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {c.tasks.map((t) => (
                        <span
                          key={t.id}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {t.team}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <UrgencyBadge urgency={c.urgency} />
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={c.overallStatus} size="sm" />
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-500">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setInspectCaseId(c.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#0f2942] hover:bg-slate-100"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Case Inspection Drawer/Modal */}
      {inspectedCase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#0f2942] px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {inspectedCase.id}
                  </span>
                  <StatusBadge status={inspectedCase.overallStatus} size="sm" />
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                  {inspectedCase.studentName} ({inspectedCase.studentId})
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectedCase.studentProgram}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectCaseId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">Concern Summary: </span>
              {inspectedCase.description}
            </div>

            {inspectedCase.tasks.some((t) => isConfidentialTeam(t.team)) && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <Lock className="h-3.5 w-3.5 text-slate-500" />
                <span>
                  Sensitive clinical notes from Counselling/Health/Safeguarding are
                  redacted in Admin view to protect student privacy.
                </span>
              </div>
            )}

            <div className="mt-5">
              <h4 className="mb-3 font-display text-sm font-semibold text-slate-900">
                Unified Timeline
              </h4>
              <Timeline entries={inspectedCase.timeline} viewerRole="Admin" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
