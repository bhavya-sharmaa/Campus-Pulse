import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExamsCorner from '../ExamsCorner';
import { renderWithProviders } from '../../test-utils/renderWithProviders';

describe('ExamsCorner integration tests', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            users: [
              { id: 1, firstName: 'Sadhana', lastName: 'Sharma', email: 'sadhana@chitkara.edu.in' },
              { id: 2, firstName: 'Aarav', lastName: 'Mehta', email: 'aarav@chitkara.edu.in' },
            ],
          }),
      })
    );
  });

  afterEach(() => {
    delete globalThis.fetch;
  });

  test('adds theory exam and practical viva to Redux timetable', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ExamsCorner />);

    const addExamBtns = screen.getAllByRole('button', { name: /\+ add to .* schedule/i });
    await user.click(addExamBtns[0]);
    expect(screen.getByText(/added to .* schedule!/i)).toBeInTheDocument();

    const allMonday = store.getState().schedule.timetable;
    const addedExam = Object.values(allMonday)
      .flat()
      .find((cls) => cls.period === 'EXAM');
    expect(addedExam).toBeDefined();

    await user.click(screen.getByRole('tab', { name: /practical & project vivas/i }));
    const addVivaBtns = screen.getAllByRole('button', { name: /\+ add viva to .* schedule/i });
    await user.click(addVivaBtns[0]);

    const addedViva = Object.values(store.getState().schedule.timetable)
      .flat()
      .find((cls) => cls.period === 'VIVA');
    expect(addedViva).toBeDefined();
  });

  test('displays nominal roll from API, filters candidates, and opens Admit Card modal', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ExamsCorner />);

    await user.click(screen.getByRole('tab', { name: /official nominal roll/i }));

    await waitFor(() => {
      expect(screen.getByText('Sadhana Sharma')).toBeInTheDocument();
      expect(screen.getByText('Aarav Mehta')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/search nominal roll candidates/i), 'Sadhana');
    expect(screen.getByText('Sadhana Sharma')).toBeInTheDocument();
    expect(screen.queryByText('Aarav Mehta')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /admit card/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/OFFICE OF THE CONTROLLER OF EXAMINATIONS/i)).toBeInTheDocument();
  });
});
