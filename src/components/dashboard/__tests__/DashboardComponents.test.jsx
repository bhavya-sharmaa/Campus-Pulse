import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardStatCard from '../DashboardStatCard';
import DashboardStatsGrid from '../DashboardStatsGrid';
import CampusNoticeCard from '../CampusNoticeCard';
import DeptCard from '../DeptCard';
import DashboardSection from '../../DashboardSection';
import { renderWithProviders } from '../../../test-utils/renderWithProviders';
import { toggleClassCompleted } from '../../../store/scheduleSlice';
import { addContact } from '../../../store/contactsSlice';

describe('Tested Dashboard Component Set', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('DashboardStatCard triggers onClick on click and Enter key', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();

    render(
      <DashboardStatCard
        icon="🎓"
        value="AIML-3-G9"
        label="Active Class Group"
        subLabel="2/12 classes done"
        onClick={onClick}
        testId="stat-card"
      />
    );

    const card = screen.getByTestId('stat-card');
    expect(screen.getByText('AIML-3-G9')).toBeInTheDocument();
    expect(screen.getByText('2/12 classes done')).toBeInTheDocument();

    await user.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  test('CampusNoticeCard renders title and list items', () => {
    render(
      <CampusNoticeCard
        title="📌 Campus Notice"
        items={['Exam schedule live', 'Library open till midnight']}
      />
    );

    expect(screen.getByText('📌 Campus Notice')).toBeInTheDocument();
    expect(screen.getByText('Exam schedule live')).toBeInTheDocument();
    expect(screen.getByText('Library open till midnight')).toBeInTheDocument();
  });

  test('DeptCard renders department info and calls onRoute with building', async () => {
    const user = userEvent.setup();
    const onRoute = jest.fn();
    const dept = {
      id: 'd1',
      name: 'Department of AI & ML',
      category: 'academic',
      building: 'Turing Block',
      floors: '3rd Floor',
      description: 'Labs and faculty offices.',
      dean: 'Dr. Ananya',
      tags: ['AI'],
    };

    render(<DeptCard dept={dept} onRoute={onRoute} />);

    expect(screen.getByText('Department of AI & ML')).toBeInTheDocument();
    expect(screen.getByText('Turing Block')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /route/i }));
    expect(onRoute).toHaveBeenCalledWith('Turing Block');
  });

  test('DashboardStatsGrid reflects live Redux schedule and contacts state', async () => {
    const onNavigateTab = jest.fn();
    const { store } = renderWithProviders(
      <DashboardStatsGrid onNavigateTab={onNavigateTab} />
    );

    expect(screen.getByText('8 Contacts')).toBeInTheDocument();
    expect(screen.getByText('2 pinned to speed-dial')).toBeInTheDocument();
    expect(screen.getByText(/0\/12 classes done \(0%\)/i)).toBeInTheDocument();

    // Dispatch Redux updates and verify reactive dashboard metrics
    act(() => {
      store.dispatch(toggleClassCompleted({ day: 'Monday', classId: 'm1' }));
      store.dispatch(
        addContact({
          name: 'New Helpdesk',
          role: 'Support',
          phone: '+91 90000 11111',
          category: 'services',
        })
      );
    });

    expect(screen.getByText('9 Contacts')).toBeInTheDocument();
    expect(screen.getByText(/1\/12 classes done \(8%\)/i)).toBeInTheDocument();

    await userEvent.click(screen.getByTestId('stat-card-schedule'));
    await userEvent.click(screen.getByTestId('stat-card-directory'));
    await userEvent.click(screen.getByTestId('stat-card-contacts'));
    expect(onNavigateTab).toHaveBeenNthCalledWith(1, 'schedule');
    expect(onNavigateTab).toHaveBeenNthCalledWith(2, 'directory');
    expect(onNavigateTab).toHaveBeenNthCalledWith(3, 'contacts');
  });

  test('DashboardSection filters departments by search/tags and routes cleanly', async () => {
    const user = userEvent.setup();
    const setActiveTab = jest.fn();
    const onRoute = jest.fn();

    renderWithProviders(
      <DashboardSection
        setActiveTab={setActiveTab}
        currentUser={{ fullName: 'Sadhana Student' }}
        onRoute={onRoute}
      />
    );

    expect(screen.getByText(/Hey there, Sadhana Student!/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /view timetable/i }));
    expect(setActiveTab).toHaveBeenCalledWith('schedule');

    const searchInput = screen.getByLabelText(/search departments/i);
    await user.type(searchInput, 'zzzznonexistent');
    expect(
      screen.getByText(/no departments match your search/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear department search/i }));
    expect(screen.queryByText(/no departments match your search/i)).not.toBeInTheDocument();
  });
});
