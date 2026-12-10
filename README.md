# UniConnect — Unified Student Support Case Management

**One Student. One Case. Every Support Team Connected.**

UniConnect is a front-end prototype built with React, Vite, Tailwind CSS, React Router, and Recharts. It solves fragmented university student support by allowing any student to submit a concern once, automatically creating one unified case (`UC-XXXX`) and coordinating Academic, Financial, Personal Support, and Counselling teams together.

## Key Features

- **Generic Student Model**: Any student can sign in with their name and Student ID (or select from 5 seeded demo profiles). Every greeting, case view, and dashboard is scoped strictly to the active student.
- **4-Screen Student Flow**:
  1. **Welcome Screen**: Dynamic greeting (`Hello {studentName}! How can we support you today?`) and quick access to support.
  2. **Submit Your Concern**: Multi-select support categories (`Academic Support`, `Financial Assistance`, `Personal Support`, `Counselling`), single concern description, urgency selector, validation, and auto-incrementing Case ID generation (`UC-1007+`).
  3. **Unified Case Dashboard**: "No need to repeat your story" banner, original concern summary, department assignment cards with owner/status/last update, and multi-case switcher.
  4. **Support Progress**: Visual progress bar, estimated resolution time, and cross-department vertical timeline.
- **Staff & Admin Role Views**:
  - Instant role switcher in the top navbar (`Student`, `Academic Team`, `Financial Team`, `Personal Support`, `Counselling Team`, `Admin`).
  - Department workspaces show only cases assigned to that team with status filters, status updates, action notes, and instant timeline & notification updates for the student.
  - **Privacy Protection**: Sensitive counselling details and clinical notes are restricted to the Counselling Team and automatically redacted in non-counselling staff and Admin views.
  - **Admin Overview**: Total cases, active vs. resolved metrics, average resolution time, Recharts bar chart of cases per department, and full case inspection modal.
- **Persistence**: State persists to `localStorage` so cases and updates survive page refreshes (with a reset button in the navbar to restore demo data).

## Folder Structure

```
src/
├── components/       # Navbar, StatusBadge, Timeline, ToastContainer, LoadingSkeleton
├── context/          # UniConnectContext (state, automation logic, localStorage sync)
├── data/             # Seeded demo students, sample cases, categories, notifications
├── pages/            # SignInPage, WelcomePage, SubmitConcernPage, CaseDashboardPage,
│                     # SupportProgressPage, StaffPortalPage, AdminDashboardPage
├── utils/            # Case status calculation, privacy-filtered timeline, metrics
├── App.jsx           # Router & role guards
├── index.css         # Tailwind v4 theme & animations
└── main.jsx          # App entrypoint
```

## Run Locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite (typically `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```
