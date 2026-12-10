# UniConnect — Unified Student Support Case Management

> **One Student. One Case. Every Support Team Connected.**

**UniConnect** is a React + Vite + Tailwind CSS prototype built for the **ServiceNow Co-Innovation Day — Track 03: Joined-Up Case Management** (*"Connect support teams around a shared view"*).

---

## 1. The Problem UniConnect Solves

In a mid-sized university with **12 separate support departments**, rising mental-health referrals (+40%), and long appointment waits (~3 weeks), a single student often faces multiple connected problems at once (for example: dropping exam marks + tuition/financial crisis + severe mental stress).

Without a joined-up system, students face three major breakdowns:
1. **Fragmented Departments & Systems**: Students must visit different offices for academic, financial, housing, and wellbeing issues.
2. **Repeating the Same Story**: Every office asks the student to explain their entire situation from scratch.
3. **No Inter-Department Communication**: Academic advisors don't know about financial holds; counsellors don't see academic extensions; and students have no clear answers to:
   - *Who is handling my problem?*
   - *How much time will it take?*
   - *Will my problem be resolved or not?*

---

## 2. How UniConnect Works (Core Solution)

### Tell Your Story Once → One Unified Case (`UC-XXXX`)
A student signs in with their name and Student ID, selects any $N$ challenges they are facing across the **12 university departments** (organized into 4 simple sections), and describes their situation **once**. UniConnect automatically creates a single Case ID (e.g., `UC-1007`) and coordinates every relevant team in parallel.

### Workload-Balanced Employee Auto-Assignment
Inside each of the 12 departments is a roster of named specialists. When a concern is submitted (or another team is looped in), `autoAssignEmployee()` checks active open tasks in that department and automatically assigns the specialist with the **lowest current workload**—showing a live assignment preview before submission.

### The 12 Connected University Departments
| Group | Departments |
| :--- | :--- |
| **Academic & Exams** | Academic Advising, Exams & Deferrals, Career & Placement |
| **Financial & Billing** | Financial Aid & Bursaries, Tuition & Billing |
| **Health & Wellbeing** | Mental Health & Counselling *(confidential)*, Campus Health Clinic *(confidential)*, Peer Mentorship & Wellbeing |
| **Campus Life & Access** | Disability & Accessibility, Residence & Housing, International Student Office, Safeguarding & Crisis *(confidential)* |

### Answering the Student's 3 Key Questions Immediately
On the **Unified Case Dashboard**, students always see:
1. **Handled By Whom?** — Primary Case Coordinator + the assigned specialist for each department task.
2. **How Much Time?** — Estimated resolution timeline + parallel routing speed vs. the 3-week sequential baseline.
3. **Will It Be Resolved?** — Live overall status (`Submitted` → `Assigned` → `In Progress` → `Resolved`), completion percentage bar, and cross-department timeline.

### Joined-Up Staff Collaboration & "+ Loop In Team"
- **Shared Case Awareness**: Each department workspace shows a **"Connected Departments on Case (`N` of 12)"** panel so teams know which other offices are involved and what their live status is.
- **Warm Internal Referrals ("Looping In")**: If one department discovers the student needs another team (e.g., Academic Advising realizes the student needs Financial Aid or Peer Mentorship), staff click **`+ Loop In Team`** directly on the existing Case ID—connecting the new specialist without making the student re-apply or repeat their story.
- **Privacy by Design**: Sensitive clinical notes entered by *Mental Health & Counselling*, *Campus Health Clinic*, or *Safeguarding & Crisis* are visible only to that team and automatically redacted in other department and Admin timelines.

---

## 3. Application Views

1. **Student Portal** (`/signin`, `/welcome`, `/submit`, `/dashboard`, `/progress/:caseId`)
   - Generic sign-in for any student (`Full Name`, `Student ID`, optional `Program / Major`). Each student sees only their own cases; new students start with a clean empty state.
   - 4-screen flow: Dynamic Welcome → Submit Your Concern (12 departments in 4 groups + auto-assignment preview) → Unified Case Dashboard → Support Progress Timeline.
2. **12 Department Staff Workspaces** (`/staff`)
   - Switch instantly between any of the 12 departments via the top navbar **View** selector.
   - Filter cases by status, view connected teams, update status/owner/shared action notes, record confidential clinical notes (for clinical teams), or loop in another department.
3. **Admin Operations Dashboard** (`/admin`)
   - Campus-wide KPIs: Total Unified Cases, Multi-Department Cases, Resolved Cases, Average Resolution Time, and a **Recharts** bar chart across all **12 departments** with a case inspection modal.

---

## 4. Tech Stack & Folder Structure

- **Frontend**: React 18, Vite 6, Tailwind CSS v4, React Router v6, Lucide Icons, Recharts
- **State & Persistence**: React Context + `localStorage` (`uniconnect_cases_v2`, `uniconnect_notifications_v2`) so changes persist across refreshes (with a navbar reset button to restore sample data)
- **Testing**: Vitest + React Testing Library (`jsdom`)

```text
src/
├── __tests__/        # End-to-end integration tests (e2eFlows.test.jsx)
├── components/       # Navbar, StatusBadge, Timeline, ToastContainer, LoadingSkeleton
├── context/          # UniConnectContext (state, auto-assignment, loop-in, localStorage)
├── data/             # 12 departments, employee rosters, seeded cases & notifications
├── pages/            # SignInPage, WelcomePage, SubmitConcernPage, CaseDashboardPage,
│                     # SupportProgressPage, StaffPortalPage, AdminDashboardPage
├── test/             # Vitest + jsdom setup (ResizeObserver mock)
├── utils/            # autoAssignEmployee, privacy filtering, status & admin metrics
├── App.jsx           # Routes and role-based guards
├── index.css         # Tailwind theme & toast animations
└── main.jsx          # Application entrypoint
```

---

## 5. Run, Test & Build Locally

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
