import React from 'react';
import { screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StudentInquiryForm from '../StudentInquiryForm';
import { renderWithProviders } from '../../test-utils/renderWithProviders';

describe('StudentInquiryForm component tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('validates fields on blur and submit, and clears form state', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StudentInquiryForm />);

    const nameInput = screen.getByLabelText(/full name/i);
    await user.click(nameInput);
    fireEvent.blur(nameInput);
    expect(screen.getByText(/full name is required\./i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /submit official inquiry/i }));
    expect(screen.getByText(/student roll\/id is required\./i)).toBeInTheDocument();
    expect(
      screen.getByText(/mobile number is required for dispatch callbacks\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/please describe your inquiry or emergency incident\./i)
    ).toBeInTheDocument();

    await user.type(nameInput, 'Sadhana Sharma');
    await user.click(screen.getByRole('button', { name: /clear form/i }));
    expect(nameInput).toHaveValue('');
    expect(screen.queryByText(/student roll\/id is required\./i)).not.toBeInTheDocument();
  });

  test('submits valid inquiry, persists ticket history, and allows clearing history', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    renderWithProviders(
      <StudentInquiryForm
        currentUser={{ fullName: 'Sadhana Student', rollNumber: '2510993368' }}
      />
    );

    expect(screen.getByLabelText(/full name/i)).toHaveValue('Sadhana Student');
    expect(screen.getByLabelText(/student roll no \/ id/i)).toHaveValue('2510993368');

    await user.type(screen.getByLabelText(/contact mobile/i), '9876543210');
    await user.selectOptions(
      screen.getByLabelText(/department \/ routing category/i),
      'academic'
    );
    await user.selectOptions(
      screen.getByLabelText(/urgency severity level/i),
      'high'
    );
    await user.type(
      screen.getByLabelText(/incident details \/ request description/i),
      'Need timetable room correction for Friday DBMS lab.'
    );

    await user.click(screen.getByRole('button', { name: /submit official inquiry/i }));
    expect(screen.getByRole('button', { name: /submitting ticket/i })).toBeDisabled();

    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(screen.getByText(/inquiry ticket #CP-/i)).toBeInTheDocument();
    expect(screen.getByText(/recent submitted inquiries/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Need timetable room correction for Friday DBMS lab\./i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear history/i }));
    expect(screen.queryByText(/recent submitted inquiries/i)).not.toBeInTheDocument();
  });
});
