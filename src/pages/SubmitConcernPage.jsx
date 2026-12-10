import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Lock,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_GROUPS, URGENCY_OPTIONS } from '../data/mockData';
import { useUniConnect } from '../context/UniConnectContext';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { autoAssignEmployee, computeSmartPriority } from '../utils/caseHelpers';

export function SubmitConcernPage() {
  const { currentUser, cases, submitConcern } = useUniConnect();
  const navigate = useNavigate();

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState('Medium');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const smartPriority = useMemo(
    () => computeSmartPriority(selectedCategories, urgency, description),
    [selectedCategories, urgency, description]
  );

  if (!currentUser) return null;

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
    if (errors.categories) {
      setErrors((prev) => ({ ...prev, categories: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (selectedCategories.length === 0) {
      nextErrors.categories = 'Please select at least one concern or support department.';
    }
    if (description.trim().length < 15) {
      nextErrors.description =
        'Please share a few more details (at least 15 characters) so teams can help right away.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const created = submitConcern({
        categories: selectedCategories,
        description,
        urgency,
      });
      setSubmitting(false);
      if (created) {
        navigate(`/dashboard?case=${created.id}`);
      }
    }, 350);
  };

  if (submitting) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="mb-4 text-sm font-semibold text-[#0f2942]">
          Analyzing priority, assigning specialists & connecting{' '}
          {selectedCategories.length}{' '}
          {selectedCategories.length === 1 ? 'department' : 'departments'}...
        </p>
        <LoadingSkeleton rows={2} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/welcome"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f2942]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Welcome
      </Link>

      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            <Sparkles className="h-3.5 w-3.5" />
            Tell Your Story Once • Connect Any of 12 University Departments
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Submit Your Concern
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Submitting as{' '}
            <span className="font-semibold text-slate-800">{currentUser.name}</span>{' '}
            ({currentUser.id}). Select as many problems as you’re facing—UniConnect
            connects every relevant office under a single Case ID so you never repeat
            your story.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-7" noValidate>
          {/* Grouped 12-department Multi-Select */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-800">
                1. What challenges are you facing right now?{' '}
                <span className="text-rose-500">*</span>
              </label>
              <span className="rounded-full bg-[#0f2942]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0f2942]">
                {selectedCategories.length} selected across 12 departments
              </span>
            </div>

            {errors.categories && (
              <p className="mb-3 text-xs font-medium text-rose-600" role="alert">
                {errors.categories}
              </p>
            )}

            <div className="space-y-5">
              {CATEGORY_GROUPS.map((group) => {
                const groupItems = CATEGORIES.filter((c) => c.group === group.id);
                return (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4"
                  >
                    <div className="mb-3">
                      <h2 className="font-display text-sm font-semibold text-slate-900">
                        {group.title}
                      </h2>
                      <p className="text-xs text-slate-500">{group.subtitle}</p>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {groupItems.map((cat) => {
                        const isSelected = selectedCategories.includes(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => toggleCategory(cat.id)}
                            aria-pressed={isSelected}
                            className={`relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                              isSelected
                                ? 'border-teal-600 bg-white shadow-xs ring-2 ring-teal-500/20'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="pr-6">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-slate-900">
                                  {cat.label}
                                </span>
                                {cat.isConfidential && (
                                  <Lock
                                    className="h-3 w-3 shrink-0 text-teal-600"
                                    title="Confidential clinical privacy"
                                  />
                                )}
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                                {cat.description}
                              </p>
                            </div>

                            <span
                              className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border ${
                                isSelected
                                  ? 'border-teal-600 bg-teal-600 text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="h-3 w-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Description (Asked Once) */}
          <div>
            <label
              htmlFor="concern-description"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              2. Explain your situation once <span className="text-rose-500">*</span>
            </label>
            <p className="mb-2 text-xs text-slate-500">
              Write what you’re facing in your own words. Every selected department
              will see the relevant context automatically—you won’t be asked to repeat
              this story.
            </p>
            <textarea
              id="concern-description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              placeholder="Example: My exam scores dropped after missing classes due to a family financial crisis. I'm worried about paying tuition fees and the stress is affecting my sleep..."
              className={`w-full rounded-2xl border bg-slate-50/50 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          {/* Urgency Selector */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              3. How urgent is this?
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {URGENCY_OPTIONS.map((opt) => {
                const active = urgency === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setUrgency(opt.value)}
                    aria-pressed={active}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#0f2942] bg-[#0f2942] text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p
                      className={`mt-0.5 text-[11px] leading-snug ${
                        active ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smart Case Priority + Auto-Assignment Preview */}
          {selectedCategories.length > 0 && (
            <div className="space-y-3">
              <div
                className={`rounded-2xl border p-4 ${
                  smartPriority.priority === 'High'
                    ? 'border-rose-200 bg-rose-50/60'
                    : 'border-blue-200 bg-blue-50/50'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      smartPriority.priority === 'High'
                        ? 'text-rose-600'
                        : 'text-[#0f2942]'
                    }`}
                  />
                  <span>Smart Case Priority: {smartPriority.priority}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {smartPriority.reason}
                </p>
              </div>

              <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-900">
                  <UserCheck className="h-4 w-4 text-teal-700" />
                  <span>
                    Smart Staff Assignment & Dedicated Coordinator (
                    {selectedCategories.length}{' '}
                    {selectedCategories.length === 1 ? 'team' : 'teams'})
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-teal-800">
                  UniConnect assigns each task to the department specialist with the
                  fewest active cases:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {selectedCategories.map((catId, idx) => {
                    const preview = autoAssignEmployee(catId, cases);
                    return (
                      <div
                        key={catId}
                        className="rounded-xl border border-teal-200 bg-white px-3 py-1.5 text-[11px]"
                      >
                        <span className="font-semibold text-slate-900">{catId}:</span>{' '}
                        <span className="font-medium text-teal-700">
                          {preview.owner}
                        </span>{' '}
                        <span className="text-slate-400">
                          ({preview.activeLoad} active)
                          {idx === 0 ? ' • Coordinator' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-500">
              {selectedCategories.length > 0
                ? `Connecting ${selectedCategories.length} ${
                    selectedCategories.length === 1 ? 'department' : 'departments'
                  } in parallel under 1 Case ID.`
                : 'Select one or more departments above.'}
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
            >
              <Send className="h-4 w-4" />
              <span>Submit Unified Case</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
