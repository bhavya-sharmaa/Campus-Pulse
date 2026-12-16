import scheduleReducer, {
  addClass,
  updateClass,
  deleteClass,
  toggleClassCompleted,
  saveClassNote,
  resetTimetable,
  setSelectedDay,
  setViewMode,
  setStatusFilter,
} from '../scheduleSlice';
import { INITIAL_TIMETABLE } from '../../components/initialTimetable';

describe('scheduleSlice unit tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('returns default initial state', () => {
    const state = scheduleReducer(undefined, { type: 'unknown' });
    expect(state.selectedDay).toBe('Monday');
    expect(state.viewMode).toBe('daily');
    expect(state.statusFilter).toBe('all');
    expect(state.timetable.Monday.length).toBe(INITIAL_TIMETABLE.Monday.length);
  });

  test('adds, updates, toggles completion, saves note, and deletes a class', () => {
    let state = scheduleReducer(undefined, { type: 'init' });

    state = scheduleReducer(
      state,
      addClass({
        day: 'Monday',
        classData: {
          period: '7',
          time: '06:30 PM - 08:00 PM',
          subject: 'React Testing Lab',
          room: 'Turing-3',
          teacher: 'Dr. Priya',
          note: '',
        },
      })
    );

    const added = state.timetable.Monday.find((c) => c.subject === 'React Testing Lab');
    expect(added).toBeDefined();
    expect(added.completed).toBe(false);

    state = scheduleReducer(
      state,
      toggleClassCompleted({ day: 'Monday', classId: added.id })
    );
    expect(
      state.timetable.Monday.find((c) => c.id === added.id).completed
    ).toBe(true);

    state = scheduleReducer(
      state,
      saveClassNote({ day: 'Monday', classId: added.id, note: 'Bring Jest cheat sheet' })
    );
    expect(
      state.timetable.Monday.find((c) => c.id === added.id).note
    ).toBe('Bring Jest cheat sheet');

    state = scheduleReducer(
      state,
      updateClass({
        day: 'Monday',
        classId: added.id,
        updatedFields: { room: 'MB-505' },
      })
    );
    expect(
      state.timetable.Monday.find((c) => c.id === added.id).room
    ).toBe('MB-505');

    state = scheduleReducer(
      state,
      deleteClass({ day: 'Monday', classId: added.id })
    );
    expect(
      state.timetable.Monday.find((c) => c.id === added.id)
    ).toBeUndefined();
  });

  test('resets timetable and updates view filters', () => {
    let state = scheduleReducer(undefined, { type: 'init' });
    state = scheduleReducer(state, setSelectedDay('Wednesday'));
    state = scheduleReducer(state, setViewMode('grid'));
    state = scheduleReducer(state, setStatusFilter('completed'));
    state = scheduleReducer(
      state,
      deleteClass({ day: 'Monday', classId: 'm1' })
    );

    expect(state.selectedDay).toBe('Wednesday');
    expect(state.viewMode).toBe('grid');
    expect(state.statusFilter).toBe('completed');
    expect(state.timetable.Monday.find((c) => c.id === 'm1')).toBeUndefined();

    state = scheduleReducer(state, resetTimetable());
    expect(state.timetable.Monday.find((c) => c.id === 'm1')).toBeDefined();
  });
});
