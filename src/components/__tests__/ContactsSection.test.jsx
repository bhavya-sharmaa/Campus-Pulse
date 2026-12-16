import React from 'react';
import { screen, waitFor, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactsSection from '../ContactsSection';
import { renderWithProviders } from '../../test-utils/renderWithProviders';

describe('ContactsSection integration tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('filters contacts by search, category, 24/7 toggle, and sorting', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ContactsSection setActiveTab={jest.fn()} />);

    expect(
      screen.getByRole('heading', { name: 'Campus Security Control Room' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Central Library & Research Desk' })
    ).toBeInTheDocument();

    // Category filter: Medical & Clinic
    await user.click(screen.getByRole('button', { name: /medical & clinic/i }));
    expect(
      screen.getByRole('heading', { name: 'Student Health & Medical Center' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Central Library & Research Desk' })
    ).not.toBeInTheDocument();

    // Reset back to All Contacts
    await user.click(screen.getByRole('button', { name: /all contacts/i }));

    // Debounced search query
    const searchInput = screen.getByLabelText(/search emergency contacts/i);
    await user.type(searchInput, 'Library');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Central Library & Research Desk' })
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { name: 'Campus Security Control Room' })
      ).not.toBeInTheDocument();
    });

    // Clear search -> all contacts visible again
    await user.click(screen.getByRole('button', { name: /clear contact search/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Campus Security Control Room' })
      ).toBeInTheDocument();
    });

    // 24/7 On-Duty toggle
    await user.click(screen.getByRole('button', { name: /all availability/i }));
    expect(
      screen.getByRole('heading', { name: 'Campus Security Control Room' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Central Library & Research Desk' })
    ).not.toBeInTheDocument();
  });

  test('pins/unpins favorites and performs full CRUD with validation', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ContactsSection setActiveTab={jest.fn()} />);

    // Initially 2 pinned contacts
    expect(screen.getByText('(2 pinned)')).toBeInTheDocument();

    // Pin Central Library
    await user.click(
      screen.getByRole('button', {
        name: /pin central library & research desk to quick dial/i,
      })
    );
    expect(screen.getByText('(3 pinned)')).toBeInTheDocument();

    // Open Add Contact modal and test validation inside the dialog
    await user.click(screen.getByRole('button', { name: /add contact/i }));
    let dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /save contact/i }));
    expect(
      within(dialog).getByText(/contact name or department title is required\./i)
    ).toBeInTheDocument();

    // Create new contact
    await user.type(
      within(dialog).getByLabelText(/contact \/ department name/i),
      'Robotics Lab Desk'
    );
    await user.type(
      within(dialog).getByLabelText(/phone number/i),
      '+91 98111 22334'
    );
    await user.type(
      within(dialog).getByLabelText(/role \/ designation/i),
      'Hardware & Drones'
    );
    await user.click(within(dialog).getByRole('button', { name: /save contact/i }));

    expect(
      screen.getByRole('heading', { name: 'Robotics Lab Desk' })
    ).toBeInTheDocument();

    // Edit newly created contact
    await user.click(screen.getByRole('button', { name: /edit robotics lab desk/i }));
    dialog = screen.getByRole('dialog');
    const roleInput = within(dialog).getByLabelText(/role \/ designation/i);
    await user.clear(roleInput);
    await user.type(roleInput, 'AI Robotics Support');
    await user.click(within(dialog).getByRole('button', { name: /update contact/i }));

    expect(screen.getByText('AI Robotics Support')).toBeInTheDocument();

    // Delete newly created contact via ConfirmModal
    await user.click(screen.getByRole('button', { name: /delete robotics lab desk/i }));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /delete contact/i }));

    expect(
      screen.queryByRole('heading', { name: 'Robotics Lab Desk' })
    ).not.toBeInTheDocument();
  });

  test('opens contact details modal and navigates to visual map', async () => {
    const user = userEvent.setup();
    const setActiveTab = jest.fn();
    renderWithProviders(<ContactsSection setActiveTab={setActiveTab} />);

    const detailsButtons = screen.getAllByRole('button', { name: /details/i });
    await user.click(detailsButtons[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /open in campus visual map/i }));
    expect(setActiveTab).toHaveBeenCalledWith('guidemap');
  });

  test('triggers and cancels 1-Click Campus SOS countdown', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    renderWithProviders(<ContactsSection setActiveTab={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: /1-click campus sos/i }));
    expect(
      screen.getByText(/Broadcasting Emergency Beacon in 5 seconds/i)
    ).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(
      screen.getByText(/Broadcasting Emergency Beacon in 4 seconds/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /false alarm/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByText(/Emergency SOS broadcast cancelled\./i)
    ).toBeInTheDocument();
  });

  test('dispatches SOS when countdown finishes and closes without cancel toast', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    renderWithProviders(<ContactsSection setActiveTab={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: /1-click campus sos/i }));
    for (let i = 0; i < 6; i += 1) {
      act(() => {
        jest.advanceTimersByTime(1000);
      });
    }

    expect(
      screen.getByRole('heading', { name: /emergency response team dispatched/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close & await dispatcher/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Emergency SOS broadcast cancelled\./i)
    ).not.toBeInTheDocument();
  });

  test('supports speed-dial actions, clipboard copy, vCard save, sorting, and directory reset', async () => {
    const user = userEvent.setup();
    const writeTextSpy = jest
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined);
    const anchorClickSpy = jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    try {
      renderWithProviders(<ContactsSection setActiveTab={jest.fn()} />);

      // SpeedDialChip copy and unpin
      const chipCopyBtns = screen.getAllByRole('button', {
        name: /copy phone number for/i,
      });
      await user.click(chipCopyBtns[0]);
      expect(writeTextSpy).toHaveBeenCalled();

      const chipUnpinBtns = screen.getAllByRole('button', {
        name: /unpin .* from speed dial/i,
      });
      await user.click(chipUnpinBtns[0]);
      expect(screen.getByText('(1 pinned)')).toBeInTheDocument();

      // ContactCard vCard download
      const saveBtns = screen.getAllByRole('button', { name: /save/i });
      await user.click(saveBtns[0]);
      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(anchorClickSpy).toHaveBeenCalled();

      // Sort by Z -> A and check Reset Filters from empty query
      await user.selectOptions(screen.getByLabelText(/sort by/i), 'name-desc');
      const searchInput = screen.getByLabelText(/search emergency contacts/i);
      await user.type(searchInput, 'zzzznonexistent');
      await waitFor(() => {
        expect(screen.getByText(/no contacts match your query/i)).toBeInTheDocument();
      });
      await user.click(screen.getByRole('button', { name: /reset filters/i }));
      await waitFor(() => {
        expect(
          screen.getByRole('heading', { name: 'Campus Security Control Room' })
        ).toBeInTheDocument();
      });

      // Reset directory via ConfirmModal restores 2 pinned contacts
      await user.click(screen.getByRole('button', { name: /^🔄 reset$/i }));
      await user.click(screen.getByRole('button', { name: /reset directory/i }));
      expect(screen.getByText('(2 pinned)')).toBeInTheDocument();
    } finally {
      writeTextSpy.mockRestore();
      anchorClickSpy.mockRestore();
    }
  });

  test('switches to lazy-loaded Helpdesk & Incident Form tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ContactsSection setActiveTab={jest.fn()} />);

    await user.click(screen.getByRole('tab', { name: /helpdesk & incident form/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Student Helpdesk & Emergency Incident Dispatch/i)
      ).toBeInTheDocument();
    });
  });
});
