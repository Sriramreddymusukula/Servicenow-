import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FilePlus2,
  FolderKanban,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useUniConnect } from '../context/UniConnectContext';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../utils/caseHelpers';

export function WelcomePage() {
  const { currentUser, studentCases } = useUniConnect();

  if (!currentUser) return null;

  const activeCases = studentCases.filter((c) => c.overallStatus !== 'Resolved');

  return (
    <div className="page-shell welcome-page mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Greeting Card */}
      <section className="welcome-hero relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2942] via-[#163a5f] to-[#0d9488] p-8 text-white shadow-lg sm:p-11">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-teal-100 backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
            <span>
              {currentUser.id} • {currentUser.program}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Hello {currentUser.name}! How can we support you today?
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
            You never have to visit separate offices or repeat your story. Submit
            one concern and UniConnect connects every relevant campus support team
            under a single case.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-teal-400"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Get Support</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
            >
              <FolderKanban className="h-4 w-4" />
              <span>
                My Cases ({studentCases.length})
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0f2942]">
            <Layers className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-display text-sm font-semibold text-slate-900">
            Tell Your Story Once
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Select all support areas you need across 12 university departments in a
            single request—academic, financial, wellbeing, or campus life.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Clock className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-display text-sm font-semibold text-slate-900">
            Live Cross-Team Progress
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Track every action across departments in one unified timeline with
            estimated resolution times.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-display text-sm font-semibold text-slate-900">
            Confidential by Design
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Sensitive clinical notes remain strictly within Counselling, Health, and
            Safeguarding teams while departments coordinate on timelines.
          </p>
        </div>
      </section>

      {/* Active Cases Preview (if any) */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Your Recent Support Cases
            </h2>
            <p className="text-xs text-slate-500">
              {activeCases.length > 0
                ? `You have ${activeCases.length} active ${
                    activeCases.length === 1 ? 'case' : 'cases'
                  } being coordinated.`
                : 'Quick overview of your submitted requests.'}
            </p>
          </div>
          {studentCases.length > 0 && (
            <Link
              to="/dashboard"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Open Unified Dashboard →
            </Link>
          )}
        </div>

        {studentCases.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-7 text-center">
            <p className="text-sm font-medium text-slate-700">
              You haven’t submitted any support cases yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Whenever you need help, click “Get Support” to create your first unified
              case.
            </p>
            <Link
              to="/submit"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163a5f]"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Get Support
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {studentCases.slice(0, 4).map((c) => (
              <Link
                key={c.id}
                to={`/dashboard?case=${c.id}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition-all hover:border-teal-300 hover:bg-teal-50/20"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0f2942]">
                      {c.id}
                    </span>
                    <StatusBadge status={c.overallStatus} size="sm" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                    {c.description}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{c.categories.join(' • ')}</span>
                  <span>{formatDate(c.createdAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
