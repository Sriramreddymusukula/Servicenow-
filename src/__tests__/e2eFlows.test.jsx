import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('UniConnect End-to-End Flows (12 Departments & Track 03)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('supports Student A N-problem submission, 3-answer clarity, cross-dept visibility, warm loop-in, privacy, 12-dept Admin chart, persistence, and Student B isolation', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // 1. Sign in as new custom Student A: Jordan Patel (and confirm Quick Demo Sign-In is removed)
    expect(screen.getByText(/Sign in to UniConnect/i)).toBeInTheDocument();
    expect(screen.queryByText(/Quick Demo Sign-In/i)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/Full Name/i), 'Jordan Patel');
    await user.type(screen.getByLabelText(/Student ID/i), 'STU-2026-801');
    await user.type(screen.getByLabelText(/Program \/ Major/i), 'B.A. Psychology');
    await user.click(screen.getByRole('button', { name: /Continue to UniConnect/i }));

    // 2. Welcome Screen (dynamic greeting)
    expect(
      await screen.findByRole('heading', {
        name: /Hello Jordan Patel! How can we support you today\?/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/You haven’t submitted any support cases yet/i)
    ).toBeInTheDocument();

    // Navigate to Submit Your Concern
    await user.click(screen.getAllByRole('link', { name: /Get Support/i })[0]);
    expect(
      await screen.findByRole('heading', { name: /Submit Your Concern/i })
    ).toBeInTheDocument();

    // 3. Test Form Validation
    await user.click(screen.getByRole('button', { name: /Submit Unified Case/i }));
    expect(
      await screen.findByText(/Please select at least one concern or support department/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Please share a few more details/i)).toBeInTheDocument();

    // 4. Select N=3 concerns across the 12 university departments
    await user.click(screen.getByRole('button', { name: /Academic Advising/i }));
    await user.click(screen.getByRole('button', { name: /Financial Aid & Bursaries/i }));
    await user.click(screen.getByRole('button', { name: /Mental Health & Counselling/i }));
    expect(screen.getByText(/3 selected across 12 departments/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Automatic Workload-Balanced Specialist Assignment/i)
    ).toBeInTheDocument();
    // Least-loaded employees in Financial Aid (Ananya Rao) and Counselling (Dr. Meera Iyer) are auto-selected
    expect(screen.getByText('Ananya Rao')).toBeInTheDocument();
    expect(screen.getByText('Dr. Meera Iyer')).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Explain your situation once/i),
      'My exam marks dropped after a family financial crisis. I cannot pay fees and the stress is hurting my sleep.'
    );
    await user.click(screen.getByRole('button', { name: /High/i }));
    await user.click(screen.getByRole('button', { name: /Submit Unified Case/i }));

    // 5. Verify Unified Case Dashboard + 3 Core Student Questions
    expect(
      await screen.findByRole('heading', { name: /Unified Case Dashboard/i }, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/No need to repeat your story/i)).toBeInTheDocument();
    expect(screen.getByText('UC-1007')).toBeInTheDocument();
    expect(screen.getByText(/Handled By Whom\?/i)).toBeInTheDocument();
    expect(screen.getByText(/How Much Time\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Will It Be Resolved\?/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Assigned Support Teams \(3\)/i })).toBeInTheDocument();

    // 6. Navigate to Support Progress & Timeline
    await user.click(screen.getByRole('link', { name: /Support Progress & Timeline/i }));
    expect(
      await screen.findByRole('heading', { name: /Support Progress/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Case created \(told story once\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Parallel routing across 3 of 12 departments/i)).toBeInTheDocument();

    // 7. Staff View: Financial Aid & Bursaries updates UC-1007
    await user.selectOptions(screen.getByLabelText('View:'), 'Financial Aid & Bursaries');
    expect(
      await screen.findByRole('heading', { name: /Financial Aid & Bursaries Workspace/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /UC-1007/i }));
    // Verify cross-department visibility strip shows all 3 connected departments
    expect(screen.getByText(/Connected Departments on UC-1007 \(3 of 12\)/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Task Status/i), 'In Progress');
    await user.type(
      screen.getByLabelText(/Shared Action Note/i),
      'Emergency grant eligibility verified; processing disbursement.'
    );
    await user.click(screen.getByRole('button', { name: /Save & Notify Student/i }));

    const finUpdates = await screen.findAllByText(
      /Emergency grant eligibility verified; processing disbursement\./i
    );
    expect(finUpdates.length).toBeGreaterThanOrEqual(1);

    // 8. Staff View: Mental Health & Counselling adds public + confidential clinical notes
    await user.selectOptions(screen.getByLabelText('View:'), 'Mental Health & Counselling');
    expect(
      await screen.findByRole('heading', { name: /Mental Health & Counselling Workspace/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /UC-1007/i }));
    await user.selectOptions(screen.getByLabelText(/Task Status/i), 'In Progress');
    await user.type(
      screen.getByLabelText(/Shared Action Note/i),
      'Initial wellbeing check-in scheduled for tomorrow 10 AM.'
    );
    const clinicalField = screen.getByLabelText(/Confidential Clinical Note/i);
    await user.clear(clinicalField);
    await user.type(clinicalField, 'Private clinical triage: moderate anxiety.');
    await user.click(screen.getByRole('button', { name: /Save & Notify Student/i }));

    const clinicalNotes = await screen.findAllByText(
      /Private clinical triage: moderate anxiety\./i
    );
    expect(clinicalNotes.length).toBeGreaterThanOrEqual(1);

    // 9. Academic Advising: verify counselling privacy + warm-referral "+ Loop In Team"
    await user.selectOptions(screen.getByLabelText('View:'), 'Academic Advising');
    expect(
      await screen.findByRole('heading', { name: /Academic Advising Workspace/i })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /UC-1007/i }));

    // Financial update visible in both Connected Departments matrix & Timeline; Counselling clinical details redacted
    expect(
      screen.getAllByText(/Emergency grant eligibility verified; processing disbursement\./i)
        .length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.queryByText(/Private clinical triage: moderate anxiety\./i)
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Initial wellbeing check-in scheduled for tomorrow 10 AM\./i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Confidential update — clinical details restricted to Mental Health & Counselling\./i)
    ).toBeInTheDocument();

    // Warm referral: Loop in Peer Mentorship & Wellbeing directly onto UC-1007
    await user.selectOptions(
      screen.getByLabelText(/Select department to loop in/i),
      'Peer Mentorship & Wellbeing'
    );
    await user.click(screen.getByRole('button', { name: /\+ Loop In Team/i }));
    expect(
      await screen.findByText(/Connected Departments on UC-1007 \(4 of 12\)/i)
    ).toBeInTheDocument();

    // 10. Admin View: Check 12-department chart & UC-1007 in table
    await user.selectOptions(screen.getByLabelText('View:'), 'Admin');
    expect(
      await screen.findByRole('heading', { name: /Admin Dashboard/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Cases per Department \(All 12 Departments\)/i)).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('UC-1007')).toBeInTheDocument();
    expect(within(table).getByText('Jordan Patel')).toBeInTheDocument();

    // 11. Student A sees all 4 departments + updates in timeline (no clinical note)
    await user.selectOptions(screen.getByLabelText('View:'), 'Student');
    await user.click(screen.getAllByRole('link', { name: /My Cases/i })[0]);
    expect(
      await screen.findByRole('heading', { name: /Assigned Support Teams \(4\)/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Support Progress & Timeline/i }));
    const studentFinUpdates = await screen.findAllByText(
      /Emergency grant eligibility verified; processing disbursement\./i
    );
    expect(studentFinUpdates.length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Initial wellbeing check-in scheduled for tomorrow 10 AM\./i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Private clinical triage: moderate anxiety\./i)
    ).not.toBeInTheDocument();

    // 12. Simulate browser refresh (localStorage persistence)
    unmount();
    render(<App />);
    const persistedFinUpdates = await screen.findAllByText(
      /Emergency grant eligibility verified; processing disbursement\./i
    );
    expect(persistedFinUpdates.length).toBeGreaterThanOrEqual(1);

    // 13. Student B isolation check: Sign out and sign in as Mateo Silva via the form
    await user.click(screen.getByRole('button', { name: /Sign out/i }));
    expect(await screen.findByText(/Sign in to UniConnect/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), 'Mateo Silva');
    await user.type(screen.getByLabelText(/Student ID/i), 'STU-2026-218');
    await user.click(screen.getByRole('button', { name: /Continue to UniConnect/i }));
    expect(
      await screen.findByRole('heading', {
        name: /Hello Mateo Silva! How can we support you today\?/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: /My Cases/i })[0]);
    expect(await screen.findByText('UC-1003')).toBeInTheDocument();
    expect(screen.queryByText('UC-1007')).not.toBeInTheDocument();
  });
});
