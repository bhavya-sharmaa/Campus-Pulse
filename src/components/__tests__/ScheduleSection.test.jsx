import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ScheduleSection from '../ScheduleSection';
import { renderWithProviders } from '../../test-utils/renderWithProviders';

describe('ScheduleSection integration tests', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            users: [{ id: 1, firstName: 'Sadhana', lastName: 'Sharma' }],
          }),
      })
    );
  });

  afterEach(() => {
    delete globalThis.fetch;
  });

  test('switches days, toggles completion, and filters by status', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ScheduleSection />);

    // Default day is Monday with 3 classes at 0% progress
    expect(screen.getByText("Monday's Timeline")).toBeInTheDocument();
    expect(screen.getByText('Progress: 0% Done')).toBeInTheDocument();
    expect(screen.getByText(/DBMS \(Database Management\)/i)).toBeInTheDocument();

    // Mark first class complete -> 1/3 = 33%
    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);
    expect(screen.getByText('Progress: 33% Done')).toBeInTheDocument();

    // Filter to Done -> only 1 completed class visible
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);

    // Filter to Pending -> 2 remaining classes
    await user.click(screen.getByRole('button', { name: 'Pending' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);

    // Switch to Tuesday
    await user.click(screen.getByRole('button', { name: /Tuesday/i }));
    expect(screen.getByText("Tuesday's Timeline")).toBeInTheDocument();
    expect(screen.getByText(/FEE \(Front End Engineering\)/i)).toBeInTheDocument();
  });

  test('validates and adds a custom class session via modal', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ScheduleSection />);

    await user.click(screen.getByRole('button', { name: /add class \/ session/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Submit empty required fields -> validation errors shown
    await user.click(screen.getByRole('button', { name: /save to timetable/i }));
    expect(screen.getByText(/subject name is required\./i)).toBeInTheDocument();
    expect(screen.getByText(/teacher or instructor name is required\./i)).toBeInTheDocument();

    // Fill required fields and submit
    await user.type(screen.getByLabelText(/subject \/ topic/i), 'Capstone Code Review');
    await user.type(screen.getByLabelText(/instructor \/ mentor/i), 'Dr. Neha');
    await user.click(screen.getByRole('button', { name: /save to timetable/i }));

    expect(screen.getByText('Capstone Code Review')).toBeInTheDocument();
    expect(screen.getByText(/session added to monday!/i)).toBeInTheDocument();
  });

  test('edits and saves a class note and deletes a class via ConfirmModal', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ScheduleSection />);

    // Add note to the first Monday class
    const addNoteBtns = screen.getAllByRole('button', { name: /add note for/i });
    await user.click(addNoteBtns[0]);

    const noteInput = screen.getByLabelText(/write note \/ task/i);
    await user.type(noteInput, 'Revise inheritance examples');
    await user.click(screen.getByRole('button', { name: /save note/i }));

    expect(screen.getByText(/💡 Note: Revise inheritance examples/i)).toBeInTheDocument();

    // Delete first class via ConfirmModal
    const deleteBtns = screen.getAllByRole('button', { name: /^delete /i });
    await user.click(deleteBtns[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /delete session/i }));

    expect(
      screen.queryByText(/💡 Note: Revise inheritance examples/i)
    ).not.toBeInTheDocument();
  });

  test('switches between Matrix Grid and lazy-loaded Exams & Viva Corner', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ScheduleSection />);

    await user.click(screen.getByRole('tab', { name: /matrix grid/i }));
    expect(screen.getByText(/Academic Class Matrix/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /exams & viva corner/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Academic Examination Board & Viva Evaluations/i)
      ).toBeInTheDocument();
    });
  });

  test('cancels note editing, resets filtered empty state, and resets timetable via ConfirmModal', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ScheduleSection />);

    // Open note editor and cancel
    const addNoteBtns = screen.getAllByRole('button', { name: /add note for/i });
    await user.click(addNoteBtns[0]);
    expect(screen.getByLabelText(/write note \/ task/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.getByText(/select a class/i)).toBeInTheDocument();

    // Filter to Done when 0 classes completed -> empty state + Show All Classes
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText(/no classes matching the "completed" filter\./i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /show all classes/i }));
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThan(0);

    // Delete first class (OOPS), then reset timetable via ConfirmModal
    const firstDeleteBtn = screen.getAllByRole('button', { name: /^delete /i })[0];
    await user.click(firstDeleteBtn);
    await user.click(screen.getByRole('button', { name: /delete session/i }));
    expect(
      screen.queryByRole('heading', { name: /OOPS \(Object Oriented Programming\)/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /reset timetable/i }));
    expect(
      screen.getByRole('heading', { name: /OOPS \(Object Oriented Programming\)/i })
    ).toBeInTheDocument();
  });

  test('validates short subject/empty room and switches to target day on add', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ScheduleSection />);

    await user.click(screen.getByRole('button', { name: /add class \/ session/i }));
    await user.type(screen.getByLabelText(/subject \/ topic/i), 'A');
    const roomInput = screen.getByLabelText(/classroom \/ lab/i);
    await user.clear(roomInput);
    await user.click(screen.getByRole('button', { name: /save to timetable/i }));

    expect(screen.getByText(/subject must be at least 2 characters\./i)).toBeInTheDocument();
    expect(screen.getByText(/classroom \/ lab venue is required\./i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/select day/i), 'Friday');
    await user.type(screen.getByLabelText(/subject \/ topic/i), 'I Review');
    await user.type(roomInput, 'Turing-2');
    await user.type(screen.getByLabelText(/instructor \/ mentor/i), 'Prof. Rao');
    await user.click(screen.getByRole('button', { name: /save to timetable/i }));

    expect(screen.getByText("Friday's Timeline")).toBeInTheDocument();
    expect(screen.getByText('AI Review')).toBeInTheDocument();
  });
});
