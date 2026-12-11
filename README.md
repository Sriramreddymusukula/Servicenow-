# UniConnect — Unified Student Support Case Management

> **One Student. One Case. Every Support Team Connected.**

**UniConnect** is a React + Vite + Tailwind CSS prototype built for the **ServiceNow Co-Innovation Day — Track 03: Joined-Up Case Management** (*"Connect support teams around a shared view"*).

---

## 1. The Problem UniConnect Solves

In a mid-sized university with **12 separate support departments**, rising mental-health referrals (+40%), and long appointment waits (~3 weeks), a single student often faces multiple connected problems at once (e.g., dropping exam marks + tuition/financial crisis + severe mental stress).

Without a joined-up system, students encounter:
1. **Fragmented Departments & Systems** — visiting different offices for academic, financial, housing, and wellbeing issues.
2. **Repeating the Same Story** — re-explaining the entire situation at every new desk.
3. **No Inter-Department Communication** — leaving students without clear answers to:
   - *Who is handling my problem?*
   - *How much time will it take?*
   - *Will my problem be resolved or not?*

---

## 2. Core Innovation & Architecture

- **Parent Unified Case (`UC-XXXX`) → Parallel Child Tasks**: One student submission automatically creates one unified Case ID and routes parallel tasks across all relevant university departments instead of sequential 3-week handoffs.
- **Tell Once, Collaborate Across 12 Teams**: Every assigned department works inside the same case, shares action items and `@mentions`, and can send **Warm Referrals** to loop in additional departments without the student ever re-applying.
- **Consent-Aware & Privacy-Preserving Collaboration**: Students control **Who Can See My Story** (`full` vs. `summary` per department), while clinical notes inside *Mental Health & Counselling*, *Campus Health Clinic*, and *Safeguarding & Crisis* remain strictly locked to that clinical team with an access audit log.

---

## 3. Implemented Features

### Core Case Management (15 Capabilities)
1. **Smart Case Priority** — Analyzes selected categories, urgency, and text signals (`computeSmartPriority`) to suggest `Low`, `Medium`, or `High` priority; staff can manually override priority with Case History logging.
2. **Smart Staff Assignment** — Checks active open tasks across each department's specialist roster and automatically assigns the specialist with the lowest workload (`autoAssignEmployee`).
3. **Dedicated Case Coordinator** — Every unified case assigns one Coordinator who monitors all involved teams, receives escalation alerts, and oversees overall progress.
4. **Shared Collaboration Workspace** — Staff exchange internal messages, `@mention` other departments (triggering staff alerts), and manage shared cross-team action items inside the same Case ID.
5. **Warm Referral Workflow** — Any team can refer a case to another department under the same Case ID; the receiving team sees an **Incoming Warm Referrals** banner and can **Accept** (auto-assigns specialist) or **Reject** with a reason.
6. **Student Progress Tracker** — Displays Case ID, assigned departments, completion progress bar, plain-language next steps (`getPlainLanguageNextStep`), and a live checklist (`Concern Submitted` → department task statuses → `Follow-up`).
7. **Next Expected Update** — Shows students when the next update is expected and from which department, with delayed-update alerts editable by staff.
8. **Privacy-Aware Information Sharing & Audit Log** — Sensitive clinical notes in *Mental Health & Counselling*, *Campus Health Clinic*, and *Safeguarding & Crisis* are restricted to authorized clinical staff, redacted in other timelines, and tracked via `sensitiveAuditLog`.
9. **Department Performance Analytics** — Admin dashboard displays total received, pending, resolved, average response time, average resolution time, satisfaction score, a Recharts 12-department bar chart, and a full 12-department metrics table.
10. **Bottleneck Detection** — Automatically detects departments with rising pending workloads or overdue tasks and raises **Bottleneck Detection** & **Workload Warning** badges.
11. **Student Feedback System** — On resolved cases, students can rate support (1–5 stars), indicate whether their concern was addressed, leave comments, or click **Request Further Assistance** to reopen the case.
12. **Case Escalation** — Tracks SLA response deadlines (`isTaskOverdue`), highlights overdue/escalated tasks, lets staff escalate delays, and alerts the assigned specialist, Coordinator, and Admin.
13. **Notification System** — Role-scoped navbar bell & toast alerts for **Students** (submissions, assignments, referrals, status updates, delays, follow-ups), **Staff** (new tasks, incoming referrals, `@mentions`, escalations), and **Admin** (bottleneck/escalation alerts).
14. **Case History** — Complete chronological timeline of submissions, assignments, priority overrides, referrals, collaboration notes, escalations, follow-ups, and feedback.
15. **Follow-up Management** — Coordinators/staff schedule follow-up dates, assign follow-up teams, record follow-up outcomes, and reopen cases when further help is needed.

### Safety, Innovation & UX Enhancements
- **Always-On Crisis Support Bar (`CrisisSupportBar.jsx`)**: Persistent urgent-help banner with expandable 24/7 confidential options (*988 Suicide & Crisis Lifeline*, *Campus Crisis Desk ext. 5555*, *Crisis Text Line*).
- **Self-Harm & Crisis Keyword Auto-Routing (`detectSelfHarmRisk`)**: Automatically detects distress/self-harm keywords in a concern description, escalates to **High Priority**, and routes immediately to **Safeguarding & Crisis**.
- **Guided 3-Step Auto-Saved Intake (`SubmitConcernPage.jsx`)**: Breaks submission into 3 calm steps (*1. Support Areas → 2. Your Story & Consent → 3. Urgency & Specialist Preview*) with `localStorage` draft auto-save.
- **Student Consent Controls (`Who Can See My Story`)**: Students choose per department whether to share their **Full Story** or **Summary Only** during intake or from their dashboard.
- **"While You Wait" Immediate Support (`CaseDashboardPage.jsx`)**: Gives students interim action steps and one-click connection to **Peer Mentorship & Wellbeing** so no student waits 3 weeks in silence.
- **Staff "My Day" Queue, Early-Warning Flags & AI Handoff Summary (`StaffPortalPage.jsx`)**: Filters urgent/overdue/repeat cases into a focused **My Day** view, surfaces **Early-Warning Flags** (`computeEarlyWarningFlags`), generates editable **AI Case Handoff Summaries** (`generateAiHandoffSummary`), and proposes **Smart Referral Suggestions** (`getSmartReferralSuggestions`).
- **Admin Impact Counter (`AdminDashboardPage.jsx`)**: Quantifies **Stories Told Once**, **Repeat Explanations Avoided**, and **Days of 3-Week Wait Saved** alongside bottleneck analytics.
- **Guided 4-Beat Pitch Tour (`GuidedDemoBanner.jsx`)**: Interactive walkthrough banner for presenting the Student → Unified Case → Staff → Admin story cleanly.

---

## 4. The 12 Connected University Departments

| Group | Departments |
| :--- | :--- |
| **Academic & Exams** | Academic Advising, Exams & Deferrals, Career & Placement |
| **Financial & Billing** | Financial Aid & Bursaries, Tuition & Billing |
| **Health & Wellbeing** | Mental Health & Counselling *(confidential)*, Campus Health Clinic *(confidential)*, Peer Mentorship & Wellbeing |
| **Campus Life & Access** | Disability & Accessibility, Residence & Housing, International Student Office, Safeguarding & Crisis *(confidential)* |

---

## 5. Seeded Demo Accounts & Quick Walkthrough

You can sign in as **any new student** (starts with a clean empty state) or sign in with one of the seeded student IDs below to inspect populated multi-department cases:

| Student Name | Student ID | Seeded Cases | Highlighted Scenarios |
| :--- | :--- | :--- | :--- |
| Maya Lin | `STU-2026-104` | `UC-1001`, `UC-1002` | Multi-dept case (`In Progress`, SLA escalation, follow-up) + `Resolved` case ready for feedback |
| Mateo Silva | `STU-2026-218` | `UC-1003` | `Assigned` across Billing, Housing, International + pending warm referral to Financial Aid |
| Amara Okafor | `STU-2026-309` | `UC-1004` | `Submitted` high-priority Counselling & Safeguarding case with escalation |
| Liam Chen | `STU-2026-415` | `UC-1005` | `Resolved` across Health Clinic, Accessibility, Academic Advising (with 5/5 feedback) |
| Sofia Al-Mansoor | `STU-2026-522` | `UC-1006` | `In Progress` across Career, Financial Aid, Counselling (delayed update banner) |

---

## 6. Tech Stack & Folder Structure

- **Frontend**: React 18, Vite 6, Tailwind CSS v4, React Router v6, Lucide Icons, Recharts
- **State & Persistence**: React Context + `localStorage` (`uniconnect_cases_v3`, `uniconnect_notifications_v3`, plus intake draft storage) with a navbar **Reset demo data** button
- **Testing**: Vitest + React Testing Library (`jsdom`)

```text
src/
├── __tests__/        # End-to-end integration tests (3 comprehensive test suites)
├── components/       # CrisisSupportBar, GuidedDemoBanner, Navbar, StatusBadge,
│                     # Timeline, ToastContainer, LoadingSkeleton
├── context/          # UniConnectContext (workflows, consent, referrals, AI summary, demo tour)
├── data/             # 12 departments, employee rosters, seeded cases & notifications
├── pages/            # SignInPage, WelcomePage, SubmitConcernPage, CaseDashboardPage,
│                     # SupportProgressPage, StaffPortalPage, AdminDashboardPage
├── test/             # Vitest + jsdom setup
├── utils/            # Smart priority, crisis detection, autoAssignEmployee, early warnings,
│                     # AI handoff summary, smart referral suggestions, privacy & admin analytics
├── App.jsx           # Routes, role guards, CrisisSupportBar & GuidedDemoBanner
├── index.css         # Tailwind theme & animations
└── main.jsx          # App entrypoint
```

---

## 7. Run, Test & Build Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
# Open http://localhost:5173 in your browser

# 3. Run automated end-to-end integration tests
npm test

# 4. Build for production
npm run build
npm run preview
```
