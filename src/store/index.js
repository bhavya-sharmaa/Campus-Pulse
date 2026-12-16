import { configureStore } from '@reduxjs/toolkit';
import contactsReducer from './contactsSlice';
import scheduleReducer from './scheduleSlice';
import examsReducer from './examsSlice';

export const store = configureStore({
  reducer: {
    contacts: contactsReducer,
    schedule: scheduleReducer,
    exams: examsReducer,
  },
  devTools: true,
});

export default store;
