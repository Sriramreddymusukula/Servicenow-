import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  HeartHandshake,
  Lock,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_GROUPS, URGENCY_OPTIONS } from '../data/mockData';
import { useUniConnect } from '../context/UniConnectContext';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import {
  autoAssignEmployee,
  computeSmartPriority,
  detectSelfHarmRisk,
} from '../utils/caseHelpers';

export function SubmitConcernPage() {
  const { currentUser, cases, submitConcern } = useUniConnect();
  const navigate = useNavigate();

  const draftKey = currentUser
    ? `uniconnect_draft_${currentUser.id}`
    : 'uniconnect_draft_anon';

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(draftKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const initialDraft = loadDraft();

  const [step, setStep] = useState(initialDraft?.step || 1);
  const [selectedCategories, setSelectedCategories] = useState(
    initialDraft?.selectedCategories || []
  );
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [urgency, setUrgency] = useState(initialDraft?.urgency || 'Medium');
  const [consentMap, setConsentMap] = useState(initialDraft?.consentMap || {});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Persist draft automatically so stressed students never lose progress (UX #9)
  useEffect(() => {
    if (!currentUser) return;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          step,
          selectedCategories,
          description,
          urgency,
          consentMap,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [draftKey, currentUser, step, selectedCategories, description, urgency, consentMap]);

  const crisisCheck = useMemo(() => detectSelfHarmRisk(description), [description]);
  const effectiveCategories = useMemo(() => {
    if (
      crisisCheck.isCrisis &&
      !selectedCategories.includes('Safeguarding & Crisis')
    ) {
      return ['Safeguarding & Crisis', ...selectedCategories];
    }
    return selectedCategories;
  }, [crisisCheck.isCrisis, selectedCategories]);

  const smartPriority = useMemo(
      () => computeSmartPriority(effectiveCategories, urgency, description),
        [effectiveCategories, urgency, description]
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

  const handleSetConsent = (team, level) => {
    setConsentMap((prev) => ({ ...prev, [team]: level }));
  };

  const clearDraft = () => {
    setStep(1);
    setSelectedCategories([]);
    setDescription('');
    setUrgency('Medium');
    setConsentMap({});
    setErrors({});
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
  };

  const handleNextFromStep1 = () => {
    if (selectedCategories.length === 0) {
      setErrors({
        categories: 'Please select at least one concern or support department.',
      });
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    if (description.trim().length < 15) {
      setErrors({
        description:
          'Please share a few more details (at least 15 characters) so teams can help right away.',
      });
      return;
    }
    setErrors({});
    setStep(3);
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
        consentMap,
      });
      try {
        localStorage.removeItem(draftKey);
      } catch {
        // ignore
      }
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
          {effectiveCategories.length}{' '}
          {effectiveCategories.length === 1 ? 'department' : 'departments'}...
        </p>
        <LoadingSkeleton rows={2} />
      </div>
    );
  }

  const stepLabels = [
    { num: 1, title: 'Select Challenges' },
    { num: 2, title: 'Your Story & Consent' },
    { num: 3, title: 'Urgency & Submit' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/welcome"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f2942] focus-visible:outline-2 focus-visible:outline-teal-600 rounded"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Welcome
        </Link>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-teal-700 font-medium">
            <Save className="h-3.5 w-3.5" />
            Draft auto-saved
          </span>
          {(selectedCategories.length > 0 || description.length > 0) && (
            <button
              type="button"
              onClick={clearDraft}
              className="text-slate-400 hover:text-slate-700 underline"
            >
              Clear draft
            </button>
          )}
        </div>
      </div>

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
            ({currentUser.id}). Take one calm step at a time—we save your draft
            automatically.
          </p>

          {/* 3-Step Guided Progress Pills */}
          <nav aria-label="Form steps" className="mt-5 grid grid-cols-3 gap-2">
            {stepLabels.map((s) => {
              const isCurrent = step === s.num;
              const isCompleted = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (s.num < step) setStep(s.num);
                  }}
                  disabled={s.num > step}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${isCurrent
                      ? 'border-[#0f2942] bg-[#0f2942] text-white'
                      : isCompleted
                        ? 'border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100'
                        : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                    }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${isCurrent
                        ? 'bg-teal-500 text-white'
                        : isCompleted
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : s.num}
                  </span>
                  <span className="truncate">{s.title}</span>
                </button>
              );
            })}
          </nav>
        </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
                {/* STEP 1: Select Challenges */}
                {step === 1 && (
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <label className="text-sm font-semibold text-slate-800">
                        Step 1: What challenges are you facing right now?{' '}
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
                                    className={`relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-teal-600 ${isSelected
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
                                      className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border ${isSelected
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

                    <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={handleNextFromStep1}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0f2942] px-6 py-3 text-sm font-semibold text-white hover:bg-[#163a5f]"
                      >
                        <span>Continue to Your Story & Consent</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Story + Self-Harm Safety Detection + Student Consent Panel */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <label
                        htmlFor="concern-description"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Step 2: Explain your situation once{' '}
                        <span className="text-rose-500">*</span>
                      </label>
                      <p className="mb-2 text-xs text-slate-500">
                        Write what you’re facing in your own words. You won’t be asked to
                        repeat this story.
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
                        className={`w-full rounded-2xl border bg-slate-50/50 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${errors.description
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

                              {/* Calm Self-Harm Crisis Routing Notice (UX #8) */}
                              {crisisCheck.isCrisis && (
                                <div
                                  role="alert"
                                  className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-950"
                                >
                                  <div className="flex items-start gap-2.5">
                                    <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                                    <div className="text-xs leading-relaxed">
                                      <p className="text-sm font-bold text-rose-900">
                                        You are not alone — immediate human support is ready for you
                                      </p>
                                      <p className="mt-1">
                                        Because you shared feelings of deep distress, UniConnect has
                                        automatically set your case to <strong>High Priority</strong>{' '}
                                        and routed it immediately to a human specialist in{' '}
                                        <strong>Safeguarding & Crisis</strong>.
                                      </p>
                                      <p className="mt-1.5 font-semibold text-rose-900">
                                        Need someone right this second? Call or text <strong>988</strong>{' '}
                                        or reach Campus Crisis at <strong>ext. 5555</strong>.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}

                                    {/* Student Consent Panel: "Who Can See My Story" (Innovation #3) */ }
                                    < div className = "rounded-2xl border border-slate-200 bg-slate-50/70 p-4" >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0f2942]">
                  <Eye className="h-4 w-4 text-teal-600" />
                  <span>Who Can See My Story (Consent Controls)</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Choose whether each assigned department sees your{' '}
                  <strong>Full Story</strong> or only a{' '}
                  <strong>Summary Only</strong> view. Clinical notes stay strictly
                  locked inside clinical teams.
                </p>

                <div className="mt-3 space-y-2">
                  {effectiveCategories.map((catId) => {
                    const level = consentMap[catId] || 'full';
                    return (
                      <div
                        key={catId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-slate-900">{catId}</span>
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                          <button
                            type="button"
                            onClick={() => handleSetConsent(catId, 'full')}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              level === 'full'
                                ? 'bg-[#0f2942] text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Full Story
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetConsent(catId, 'summary')}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              level === 'summary'
                                ? 'bg-teal-600 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Summary Only
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Departments
                      </button>
                      <button
                        type="button"
                        onClick={handleNextFromStep2}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0f2942] px-6 py-3 text-sm font-semibold text-white hover:bg-[#163a5f]"
                      >
                        <span>Continue to Urgency & Review</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
          )}

            {/* STEP 3: Urgency, Smart Priority + Assignment Preview & Submit */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-800">
                    Step 3: How urgent is this?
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
                          className={`rounded-xl border p-3 text-left transition-all ${active
                              ? 'border-[#0f2942] bg-[#0f2942] text-white shadow-xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                            }`}
                        >
                          <p className="text-xs font-bold">{opt.label}</p>
                          <p
                            className={`mt-0.5 text-[11px] leading-snug ${active ? 'text-slate-200' : 'text-slate-500'
                              }`}
                          >
                            {opt.hint}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                    {/* Smart Case Priority Preview */}
                    <div
                      className={`rounded-2xl border p-4 ${smartPriority.priority === 'High'
                          ? 'border-rose-200 bg-rose-50/60'
                          : 'border-blue-200 bg-blue-50/50'
                        }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                        {smartPriority.isCrisis ? (
                          <ShieldAlert className="h-4 w-4 text-rose-600" />
                        ) : (
                          <AlertTriangle
                            className={`h-4 w-4 ${smartPriority.priority === 'High'
                                ? 'text-rose-600'
                                : 'text-[#0f2942]'
                              }`}
                          />
                        )}
                        <span>Smart Case Priority: {smartPriority.priority}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        {smartPriority.reason}
                      </p>
                    </div>

                    {/* Smart Staff Assignment Preview */}
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-900">
                        <UserCheck className="h-4 w-4 text-teal-700" />
                        <span>
                          Smart Staff Assignment & Dedicated Coordinator (
                          {effectiveCategories.length}{' '}
                          {effectiveCategories.length === 1 ? 'team' : 'teams'})
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-teal-800">
                        UniConnect assigns each task to the department specialist with the
                        fewest active cases:
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                          {
                            effectiveCategories.map((catId, idx) => {
                              const preview = autoAssignEmployee(catId, cases);
                              const visibility = consentMap[catId] || 'full';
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
                                    ({preview.activeLoad} active •{' '}
                                    {visibility === 'summary' ? 'Summary Only' : 'Full Story'})
                                    {idx === 0 ? ' • Coordinator' : ''}
                                  </span>
                                </div>
                              );
                            })
                          }
                </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Story & Consent
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
                      >
                        <Send className="h-4 w-4" />
                        <span>Submit Unified Case</span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
      </div>
      </div>
      );
}
