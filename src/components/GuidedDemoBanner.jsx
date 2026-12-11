import { useNavigate } from 'react-router-dom';
import { ArrowRight, PlayCircle, X } from 'lucide-react';
import { useUniConnect } from '../context/UniConnectContext';

const DEMO_STEPS = [
  {
    title: '1. Student Problem & Portal',
    description:
      'Signed in as Maya Lin. She faces academic, financial, and stress issues—no repeating her story across 12 desks.',
    actionLabel: 'Open Guided 3-Step Form',
    go: ({ switchRole, navigate }) => {
      switchRole('Student');
      navigate('/submit');
    },
  },
  {
    title: '2. Unified Case & "While You Wait"',
    description:
      'Inspect UC-1001: 1 Story → 4 Connected Departments, plain-language next steps, and consent controls.',
    actionLabel: 'View Maya’s Dashboard',
    go: ({ switchRole, navigate }) => {
      switchRole('Student');
      navigate('/dashboard?case=UC-1001');
    },
  },
  {
    title: '3. Staff "My Day", AI Summary & Smart Referrals',
    description:
      'See Academic Advising’s My Day queue, Early-Warning flags, AI handoff summary, and Smart Referral suggestions.',
    actionLabel: 'Open Staff Workspace',
    go: ({ switchRole, navigate }) => {
      switchRole('Academic Advising');
      navigate('/staff?case=UC-1001');
    },
  },
  {
    title: '4. Admin Impact Counter & Bottlenecks',
    description:
      'Review repeats avoided, days of 3-week wait saved, bottleneck detection, and 12-department analytics.',
    actionLabel: 'Open Admin Impact View',
    go: ({ switchRole, navigate }) => {
      switchRole('Admin');
      navigate('/admin');
    },
  },
];

export function GuidedDemoBanner() {
  const { guidedDemoStep, setGuidedDemoStep, stopGuidedDemo, switchRole } =
    useUniConnect();
  const navigate = useNavigate();

  if (guidedDemoStep === null || guidedDemoStep === undefined) return null;

  const current = DEMO_STEPS[guidedDemoStep] || DEMO_STEPS[0];
  const isLast = guidedDemoStep >= DEMO_STEPS.length - 1;

  const handleNext = () => {
    const nextIdx = isLast ? 0 : guidedDemoStep + 1;
    setGuidedDemoStep(nextIdx);
    DEMO_STEPS[nextIdx].go({ switchRole, navigate });
  };

  return (
    <div
      role="region"
      aria-label="Guided pitch demo walkthrough"
      className="guided-banner border-b border-teal-300 bg-gradient-to-r from-[#0f2942] to-[#0d9488] text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-start gap-2.5 text-xs">
          <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
          <div>
            <span className="font-bold text-teal-200">
              Guided Demo ({guidedDemoStep + 1}/{DEMO_STEPS.length}) — {current.title}:
            </span>{' '}
            <span className="text-slate-100">{current.description}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => current.go({ switchRole, navigate })}
            className="rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
          >
            {current.actionLabel}
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 rounded-lg bg-teal-400 px-3 py-1 text-xs font-bold text-[#0f2942] hover:bg-teal-300 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span>{isLast ? 'Restart Tour' : 'Next Beat'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={stopGuidedDemo}
            aria-label="Exit guided demo"
            className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
