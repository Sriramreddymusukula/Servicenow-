import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('UniConnect End-to-End Flows (All 15 Features)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('verifies all 15 features across Student, Staff, Coordinator, Privacy, Referrals, Escalation, Analytics, Feedback, and Persistence', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // 1. Sign in as new custom Student A: Jordan Patel
    expect(screen.getByText(/Sign in to UniConnect/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Full Name/i), 'Jordan Patel');
    await user.type(screen.getByLabelText(/Student ID/i), 'STU-2026-801');
    await user.type(screen.getByLabelText(/Program \/ Major/i), 'B.A. Psychology');
    await user.click(screen.getByRole('button', { name: /Continue to UniConnect/i }));

    expect(
      await screen.findByRole('heading', {
        name: /Hello Jordan Patel! How can we support you today\?/i,
      })
    ).toBeInTheDocument();

    // 2. Submit Concern with Smart Priority + Smart Staff Assignment
    await user.click(screen.getAllByRole('link', { name: /Get Support/i })[0]);
    await user.click(screen.getByRole('button', { name: /Academic Advising/i }));
    await user.click(screen.getByRole('button', { name: /Financial Aid & Bursaries/i }));
    await user.click(screen.getByRole('button', { name: /Mental Health & Counselling/i }));

    await user.type(
      screen.getByLabelText(/Explain your situation once/i),
      'My exam marks dropped after a family financial crisis. I cannot pay fees and the stress is causing severe insomnia.'
    );
    await user.click(screen.getByRole('button', { name: /High/i }));

    // Smart Case Priority & Smart Staff Assignment assertions
    expect(screen.getByText(/Smart Case Priority: High/i)).toBeInTheDocument();
    expect(screen.getByText('Ananya Rao')).toBeInTheDocument();
    expect(screen.getByText('Dr. Meera Iyer')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Submit Unified Case/i }));

    // 3. Student Dashboard: 3 core questions + Next Expected Update
    expect(
      await screen.findByRole('heading', { name: /Unified Case Dashboard/i }, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText('UC-1007')).toBeInTheDocument();
    expect(screen.getByText(/Handled By Whom\?/i)).toBeInTheDocument();
    expect(screen.getByText(/How Much Time\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Will It Be Resolved\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Your next update from/i)).toBeInTheDocument();

    // 4. Student Progress Tracker Checklist
    await user.click(screen.getByRole('link', { name: /Support Progress & Timeline/i }));
    expect(await screen.findByText('Concern Submitted')).toBeInTheDocument();
    expect(screen.getByText(/UC-1007 — Support Request Checklist/i)).toBeInTheDocument();

    // 5. Staff Workspace: Financial Aid updates task & escalates delay
    await user.selectOptions(screen.getByLabelText('View:'), 'Financial Aid & Bursaries');
    expect(
      await screen.findByRole('heading', { name: /Financial Aid & Bursaries Workspace/i })
    ).toBeInTheDocument();

    // Check Incoming Warm Referral banner from seeded UC-1003
    expect(screen.getByText(/Incoming Warm Referrals for Financial Aid & Bursaries/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /UC-1007/i }));
    await user.selectOptions(screen.getByLabelText(/Task Status/i), 'In Progress');
    await user.type(
      screen.getByLabelText(/Shared Action Note/i),
      'Emergency grant eligibility verified; processing disbursement.'
    );
    await user.click(screen.getByRole('button', { name: /Save & Notify Student/i }));
    expect(
      (await screen.findAllByText(/Emergency grant eligibility verified; processing disbursement\./i)).length
    ).toBeGreaterThanOrEqual(1);

    // Escalate Delay
    await user.click(screen.getByRole('button', { name: /Escalate Delay/i }));
    expect(await screen.findByText(/SLA Escalation Active/i)).toBeInTheDocument();

    // 6. Mental Health & Counselling: Confidential Note + Privacy Audit Log
    await user.selectOptions(screen.getByLabelText('View:'), 'Mental Health & Counselling');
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
    expect(await screen.findByText(/Privacy Access Audit Log:/i)).toBeInTheDocument();

    // 7. Academic Advising (Coordinator): Priority Override + Collaborate & Warm Referral + Follow-up
    await user.selectOptions(screen.getByLabelText('View:'), 'Academic Advising');
    await user.click(screen.getByRole('button', { name: /UC-1007/i }));

    // Verify Counselling clinical privacy redaction
    expect(
      screen.queryByText(/Private clinical triage: moderate anxiety\./i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Confidential update — clinical details restricted to Mental Health & Counselling\./i)
    ).toBeInTheDocument();

    // Switch to Collaborate & Refer tab
    await user.click(screen.getByRole('button', { name: /Collaborate & Refer/i }));
    await user.type(
      screen.getByPlaceholderText(/Write an internal coordination note/i),
      'Please prioritize bursary before exam registration.'
    );
    await user.click(screen.getByRole('button', { name: /Post Note/i }));
    expect(
      (await screen.findAllByText(/Please prioritize bursary before exam registration\./i)).length
    ).toBeGreaterThanOrEqual(1);

    // Shared Action Item
    await user.type(
      screen.getByPlaceholderText(/Add shared action item/i),
      'Confirm fee waiver status'
    );
    await user.click(screen.getByRole('button', { name: /^Add$/i }));
    expect(await screen.findByText('Confirm fee waiver status')).toBeInTheDocument();

    // Initiate Warm Referral to Peer Mentorship & Wellbeing
    await user.selectOptions(
      screen.getByLabelText(/Select department to refer/i),
      'Peer Mentorship & Wellbeing'
    );
    await user.type(
      screen.getByPlaceholderText(/Referral reason/i),
      'Student needs interim peer check-in while waiting.'
    );
    await user.click(screen.getByRole('button', { name: /Send Warm Referral/i }));
    expect(
      await screen.findByText(/Academic Advising → Peer Mentorship & Wellbeing/i)
    ).toBeInTheDocument();

    // Next Update & Follow-ups tab
    await user.click(screen.getByRole('button', { name: /Next Update & Follow-ups/i }));
    await user.type(
      screen.getByPlaceholderText(/Follow-up goal/i),
      'Weekly progress check-in'
    );
    await user.click(screen.getByRole('button', { name: /Schedule/i }));
    expect(
      (await screen.findAllByText(/Weekly progress check-in/i)).length
    ).toBeGreaterThanOrEqual(1);

    // 8. Receiving Department (Peer Mentorship & Wellbeing) Accepts Warm Referral
    await user.selectOptions(screen.getByLabelText('View:'), 'Peer Mentorship & Wellbeing');
    expect(
      await screen.findByText(/Incoming Warm Referrals for Peer Mentorship & Wellbeing/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Accept Referral/i }));
    expect(
      await screen.findByText(/Connected Departments on UC-1007 \(4 of 12\)/i)
    ).toBeInTheDocument();

    // 9. Admin Dashboard: Department Performance Analytics, Bottlenecks & Escalations
    await user.selectOptions(screen.getByLabelText('View:'), 'Admin');
    expect(
      await screen.findByRole('heading', { name: /Admin Dashboard/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Bottleneck Detection/i)).toBeInTheDocument();
    expect(screen.getByText(/Active Case Escalations/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Department Performance Analytics \(All 12 Departments\)/i)
    ).toBeInTheDocument();

    // 10. Student Feedback System on a Resolved Case (Maya Lin -> UC-1002)
    await user.selectOptions(screen.getByLabelText('View:'), 'Student');
    await user.click(screen.getByRole('button', { name: /Sign out/i }));
    await user.type(screen.getByLabelText(/Full Name/i), 'Maya Lin');
    await user.type(screen.getByLabelText(/Student ID/i), 'STU-2026-104');
    await user.click(screen.getByRole('button', { name: /Continue to UniConnect/i }));

    await user.click(screen.getAllByRole('link', { name: /My Cases/i })[0]);
    await user.click(screen.getByRole('button', { name: /UC-1002/i }));
    expect(
      await screen.findByText(/How was your support experience\?/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Rate 4 stars/i }));
    await user.type(
      screen.getByPlaceholderText(/Share optional comments/i),
      'Coordinated support resolved my exam clash fast.'
    );
    await user.click(screen.getByRole('button', { name: /Submit Feedback/i }));
    expect(
      await screen.findByText(/Feedback Submitted: 4\/5 Stars/i)
    ).toBeInTheDocument();

    // Confirm Maya Lin cannot see Jordan Patel's UC-1007
    expect(screen.queryByText('UC-1007')).not.toBeInTheDocument();

    // 11. Persistence across unmount/remount
    unmount();
    render(<App />);
    expect(
      await screen.findByText(/Feedback Submitted: 4\/5 Stars/i)
    ).toBeInTheDocument();
  });
});
