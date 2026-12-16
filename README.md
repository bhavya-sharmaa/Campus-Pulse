# CampusPulse — Interactive Campus Directory, Schedule & Emergency Portal

CampusPulse is a production-ready React + Vite + Redux Toolkit web application built for **Chitkara University (AIML-3-G9)** students to manage weekly class timetables, exam nominal rolls, campus navigation, and 24/7 emergency contacts.

## Key Engineering Highlights

### 1. Testing Suite (Jest & React Testing Library)
- **Unit Tests**:
  - Redux slices (`src/store/__tests__/scheduleSlice.test.js`, `src/store/__tests__/contactsSlice.test.js`)
  - Debounce custom hook (`src/hooks/__tests__/useDebounce.test.js`)
  - Safe storage utilities (`src/utils/__tests__/storage.test.js`)
- **UI & Tested Dashboard Component Set**:
  - Reusable UI primitives (`src/components/ui/__tests__/ModalAndFormField.test.jsx`)
  - Modular Dashboard component set (`src/components/dashboard/__tests__/DashboardComponents.test.jsx`)
- **Integration Tests**:
  - `src/components/__tests__/ScheduleSection.test.jsx` (day switching, completion tracking, status filtering, modal validation & creation, note editing, confirm deletion, lazy-loaded Exams Corner)
  - `src/components/__tests__/ContactsSection.test.jsx` (debounced search, category/24-7 filters, speed-dial pinning, full CRUD, details modal navigation, SOS countdown modal)

### 2. Performance Optimization & Re-render Control
- **Isolated Live Clock (`src/components/ui/LiveClock.jsx`)**: Moved the 1-second timer out of `App.jsx` so the root application tree no longer re-renders every second.
- **Route-level & Tab-level Code Splitting**: Pages in `App.jsx` and `ExamsCorner` in `ScheduleSection.jsx` use `React.lazy` + `Suspense` + `ErrorBoundary`.
- **Memoization (`React.memo`, `useMemo`, `useCallback`)**:
  - Extracted memoized `ScheduleClassCard`, `ScheduleMatrixView`, `ContactCard`, `SpeedDialChip`, `DashboardStatCard`, `DashboardStatsGrid`, `CampusNoticeCard`, and `DeptCard`.
  - Memoized `ToastProvider` context API (`src/context/ToastContext.jsx`) so consumer effects do not re-trigger on toast updates.
  - Debounced contact search input via `useDebounce` (`src/hooks/useDebounce.js`).

### 3. Production Readiness & Bug Fixes
- Replaced blocking `window.confirm()` calls with an accessible `<ConfirmModal />` dialog.
- Replaced clickable `<div>` checkboxes in `ScheduleClassCard` with semantic `role="checkbox"` `<button>` controls and added `aria-label` / `aria-pressed` / `aria-labelledby` attributes.
- Fixed class note visibility bug where editing one class note hid notes on other classes.
- Added safe `localStorage` / `sessionStorage` JSON helpers (`src/utils/storage.js`) and clipboard fallback handling.

## Scripts

```bash
npm run dev            # Start Vite development server
npm run lint           # Run Oxlint static checks
npm test               # Run Jest + React Testing Library test suite
npm run test:watch     # Run tests in watch mode
npm run test:coverage  # Generate test coverage report
npm run build          # Build production bundle into dist/
npm run preview        # Preview production build locally
npm run verify         # Run lint, tests, and production build together
```

## Environment Variables

Copy `.env.example` to `.env.local` to customize environment configuration:

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_APP_NAME` | `CampusPulse` | Application title |
| `VITE_CAMPUS_NAME` | `Chitkara University` | Campus badge label |
| `VITE_CLASS_GROUP` | `AIML-3-G9` | Default timetable & exam cohort |
| `VITE_NOMINAL_ROLL_API_URL` | `https://dummyjson.com/users?limit=20` | Primary nominal roll REST endpoint |
| `VITE_NOMINAL_ROLL_BACKUP_API_URL` | `https://jsonplaceholder.typicode.com/users` | Fallback REST endpoint |
| `VITE_GITHUB_API_URL` | `https://api.github.com` | GitHub profile viewer API base |
| `VITE_SOS_COUNTDOWN_SECONDS` | `5` | Emergency SOS countdown duration |

## Deployment (Vercel & Netlify)

Both platforms are pre-configured for client-side routing (`BrowserRouter`) and asset caching:
- **Vercel**: Uses `vercel.json` (`rewrites` -> `/index.html`, immutable `/assets/` cache headers, security headers).
  - Run `npx vercel --prod` or connect the Git repository in Vercel Dashboard (Framework Preset: **Vite**).
- **Netlify**: Uses `netlify.toml` (`npm run build`, publish `dist`, SPA `/* -> /index.html` 200 redirect, security headers).
  - Run `npx netlify-cli deploy --prod` or connect the Git repository in Netlify Dashboard.
