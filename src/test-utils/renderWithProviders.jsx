import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import contactsReducer from '../store/contactsSlice';
import scheduleReducer from '../store/scheduleSlice';
import examsReducer from '../store/examsSlice';
import { ToastProvider } from '../context/ToastContext';
import ToastContainer from '../components/ui/ToastContainer';

export function createTestStore(preloadedState) {
  return configureStore({
    reducer: {
      contacts: contactsReducer,
      schedule: scheduleReducer,
      exams: examsReducer,
    },
    preloadedState,
  });
}

export function renderWithProviders(
  ui,
  {
    preloadedState,
    store = createTestStore(preloadedState),
    route = '/',
    includeToastContainer = true,
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          <ToastProvider>
            {children}
            {includeToastContainer && <ToastContainer />}
          </ToastProvider>
        </MemoryRouter>
      </Provider>
    );
  }

  return {
    store,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}
