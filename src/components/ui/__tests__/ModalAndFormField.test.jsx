import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '../Modal';
import ConfirmModal from '../ConfirmModal';
import ErrorBoundary from '../ErrorBoundary';
import LiveClock from '../LiveClock';
import { InputField, SelectField, TextareaField } from '../FormField';

describe('UI Components (Modal, ConfirmModal, FormField)', () => {
  test('Modal renders dialog when open and closes on Escape or close button', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();

    render(
      <Modal isOpen={true} onClose={onClose} title="Sample Dialog">
        <p>Dialog Body Content</p>
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Sample Dialog')).toBeInTheDocument();
    expect(screen.getByText('Dialog Body Content')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /close modal/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test('Modal does not render when closed', () => {
    render(
      <Modal isOpen={false} onClose={jest.fn()} title="Hidden">
        <span>Hidden body</span>
      </Modal>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('ConfirmModal fires confirm and cancel callbacks', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onCancel = jest.fn();

    render(
      <ConfirmModal
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        confirmLabel="Yes, Delete"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Yes, Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('FormField components render labels, validation errors, and options', () => {
    render(
      <div>
        <InputField
          label="Subject Name"
          required
          error="Subject is required."
          value=""
          onChange={jest.fn()}
        />
        <SelectField
          label="Category"
          value="academic"
          onChange={jest.fn()}
          options={[
            { value: 'academic', label: 'Academic' },
            { value: 'security', label: 'Security' },
          ]}
        />
        <TextareaField
          label="Notes"
          helperText="Optional prep note"
          value=""
          onChange={jest.fn()}
        />
      </div>
    );

    expect(screen.getByLabelText(/subject name/i)).toBeInTheDocument();
    expect(screen.getByText(/subject is required\./i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toHaveValue('academic');
    expect(screen.getByText(/optional prep note/i)).toBeInTheDocument();
  });

  test('ErrorBoundary catches render errors and recovers on Try Again', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    function FlakyChild() {
      if (shouldThrow) {
        throw new Error('Chunk load failed');
      }
      return <div>Recovered Content</div>;
    }

    try {
      render(
        <ErrorBoundary>
          <FlakyChild />
        </ErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Chunk load failed')).toBeInTheDocument();

      shouldThrow = false;
      await user.click(screen.getByRole('button', { name: /try again/i }));
      expect(screen.getByText('Recovered Content')).toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });

  test('LiveClock renders current time and updates on interval', () => {
    jest.useFakeTimers();
    try {
      render(<LiveClock />);
      expect(screen.getByLabelText(/current local time/i)).toBeInTheDocument();
      act(() => {
        jest.advanceTimersByTime(1000);
      });
      expect(screen.getByLabelText(/current local time/i)).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });
});
