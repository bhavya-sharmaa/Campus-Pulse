import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_TIMETABLE } from '../components/initialTimetable';
import { readJsonStorage, writeJsonStorage } from '../utils/storage';

const STORAGE_KEY = 'campuspulse_timetable_v1';

const generateClassId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `cls-${crypto.randomUUID()}`;
  }
  return `cls-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
};

const getInitialTimetable = () => {
  const stored = readJsonStorage(
    typeof window !== 'undefined' ? window.localStorage : null,
    STORAGE_KEY,
    INITIAL_TIMETABLE
  );
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
    return INITIAL_TIMETABLE;
  }
  return stored;
};

const persistTimetable = (timetable) => {
  writeJsonStorage(
    typeof window !== 'undefined' ? window.localStorage : null,
    STORAGE_KEY,
    timetable
  );
};

const initialState = {
  timetable: getInitialTimetable(),
  selectedDay: 'Monday',
  viewMode: 'daily', // 'daily' | 'grid' | 'exams'
  statusFilter: 'all', // 'all' | 'pending' | 'completed'
};

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState,
  reducers: {
    addClass: (state, action) => {
      const { day, classData } = action.payload;
      const newClass = {
        id: generateClassId(),
        completed: false,
        note: '',
        ...classData,
      };
      if (!state.timetable[day]) {
        state.timetable[day] = [];
      }
      state.timetable[day].push(newClass);
      persistTimetable(state.timetable);
    },
    updateClass: (state, action) => {
      const { day, classId, updatedFields } = action.payload;
      const dayClasses = state.timetable[day];
      if (dayClasses) {
        const index = dayClasses.findIndex((c) => c.id === classId);
        if (index !== -1) {
          dayClasses[index] = { ...dayClasses[index], ...updatedFields };
          persistTimetable(state.timetable);
        }
      }
    },
    deleteClass: (state, action) => {
      const { day, classId } = action.payload;
      if (state.timetable[day]) {
        state.timetable[day] = state.timetable[day].filter((c) => c.id !== classId);
        persistTimetable(state.timetable);
      }
    },
    toggleClassCompleted: (state, action) => {
      const { day, classId } = action.payload;
      const dayClasses = state.timetable[day];
      if (dayClasses) {
        const target = dayClasses.find((c) => c.id === classId);
        if (target) {
          target.completed = !target.completed;
          persistTimetable(state.timetable);
        }
      }
    },
    saveClassNote: (state, action) => {
      const { day, classId, note } = action.payload;
      const dayClasses = state.timetable[day];
      if (dayClasses) {
        const target = dayClasses.find((c) => c.id === classId);
        if (target) {
          target.note = note;
          persistTimetable(state.timetable);
        }
      }
    },
    resetTimetable: (state) => {
      state.timetable = INITIAL_TIMETABLE;
      persistTimetable(state.timetable);
    },
    setSelectedDay: (state, action) => {
      state.selectedDay = action.payload;
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.statusFilter = action.payload;
    },
  },
});

export const {
  addClass,
  updateClass,
  deleteClass,
  toggleClassCompleted,
  saveClassNote,
  resetTimetable,
  setSelectedDay,
  setViewMode,
  setStatusFilter,
} = scheduleSlice.actions;

export default scheduleSlice.reducer;
