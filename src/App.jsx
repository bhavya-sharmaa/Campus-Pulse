import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/ui/ToastContainer';
import ErrorBoundary from './components/ui/ErrorBoundary';
import PageLoader from './components/ui/PageLoader';
import { readJsonStorage, writeJsonStorage, removeStorageKeys } from './utils/storage';

// Route-based code splitting with React.lazy
const LoginSection = lazy(() => import('./components/LoginSection'));
const DashboardSection = lazy(() => import('./components/DashboardSection'));
const MapSection = lazy(() => import('./components/MapSection'));
const GuideMapSection = lazy(() => import('./components/GuideMapSection'));
const GuideMapCanvas = lazy(() => import('./components/GuideMapCanvas'));
const ExploreNearby = lazy(() => import('./components/ExploreNearby'));
const SpotDetailPage = lazy(() => import('./components/SpotDetailPage'));
const SavedPlacesPage = lazy(() => import('./components/SavedPlacesPage'));
const ScheduleSection = lazy(() => import('./components/ScheduleSection'));
const ContactsSection = lazy(() => import('./components/ContactsSection'));
const StudentInquiryForm = lazy(() => import('./components/StudentInquiryForm'));
const GitHubProfileViewer = lazy(() => import('./components/GitHubProfileViewer'));

export default function App() {
  const navigate = useNavigate();

  // Login & Auth State synced with Session / Local storage (safe JSON parsing)
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return (
      sessionStorage.getItem('isLoggedIn') === 'true' ||
      localStorage.getItem('isLoggedIn') === 'true'
    );
  });

  const [currentUser, setCurrentUser] = useState(() => {
    return (
      readJsonStorage(sessionStorage, 'currentUser', null) ||
      readJsonStorage(localStorage, 'currentUser', null)
    );
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Main UI States
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1200;
    }
    return false;
  });

  // Theme Syncing
  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }
  }, [isDark]);

  // Handle login form submission
  const handleLogin = useCallback(
    (credentials) => {
      if (credentials && typeof credentials.preventDefault === 'function') {
        credentials.preventDefault();
      }

      const emailInput =
        credentials && credentials.email ? credentials.email.trim() : email.trim();
      const passwordInput =
        credentials && credentials.password ? credentials.password : password;
      const rememberMeInput =
        credentials && credentials.rememberMe !== undefined
          ? credentials.rememberMe
          : rememberMe;

      if (!emailInput || !passwordInput) {
        setLoginError('Please enter both Email and Password.');
        return;
      }

      const demoUser = {
        fullName: 'Sadhana Student',
        rollNumber: '2510993368',
        department: 'aiml',
        year: '2',
        email: 'student@chitkara.edu.in',
      };

      const existingUsers = readJsonStorage(localStorage, 'users', []);
      const isDemo =
        emailInput.toLowerCase() === 'student@chitkara.edu.in' &&
        (passwordInput === 'password123' || passwordInput === 'password12345');
      const matchedUser = isDemo
        ? demoUser
        : existingUsers.find(
            (u) =>
              u.email.toLowerCase() === emailInput.toLowerCase() &&
              u.password === passwordInput
          );

      if (matchedUser) {
        setIsLoggedIn(true);
        setCurrentUser(matchedUser);
        setLoginError('');

        const storage = rememberMeInput ? localStorage : sessionStorage;
        storage.setItem('isLoggedIn', 'true');
        writeJsonStorage(storage, 'currentUser', matchedUser);
        navigate('/dashboard');
      } else if (emailInput.includes('@') && passwordInput.length >= 6) {
        const fallbackUser = {
          fullName: emailInput
            .split('@')[0]
            .replace(/[^a-zA-Z]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          rollNumber: '251099' + Math.floor(1000 + Math.random() * 9000),
          department: 'aiml',
          year: '2',
          email: emailInput,
        };
        setIsLoggedIn(true);
        setCurrentUser(fallbackUser);
        setLoginError('');

        const storage = rememberMeInput ? localStorage : sessionStorage;
        storage.setItem('isLoggedIn', 'true');
        writeJsonStorage(storage, 'currentUser', fallbackUser);
        navigate('/dashboard');
      } else {
        setLoginError(
          'Invalid credentials. Register a new account or use the demo credentials.'
        );
      }
    },
    [email, password, rememberMe, navigate]
  );

  // Handle logout
  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setEmail('');
    setPassword('');
    removeStorageKeys(sessionStorage, ['isLoggedIn', 'currentUser']);
    removeStorageKeys(localStorage, ['isLoggedIn', 'currentUser']);
    navigate('/login');
  }, [navigate]);

  // Helper for components using setActiveTab
  const setActiveTab = useCallback(
    (tabId) => {
      navigate(`/${tabId}`);
    },
    [navigate]
  );

  // Route helper from University Directory on Dashboard
  const handleRouteFromDashboard = useCallback(
    (buildingName) => {
      const cleanName = buildingName.split('(')[0].trim();
      setSearchQuery(cleanName);
      navigate('/directory');
    },
    [navigate]
  );

  // If user is not logged in, render ONLY the authentic Login Page (NO navbar)
  if (!isLoggedIn) {
    return (
      <div className="app-container">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader label="Loading login portal..." />}>
            <LoginSection
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              loginError={loginError}
              handleLogin={handleLogin}
              onLogin={handleLogin}
              rememberMe={rememberMe}
              setRememberMe={setRememberMe}
            />
          </Suspense>
        </ErrorBoundary>
        <ToastContainer />
      </div>
    );
  }

  // Once logged in: Persistent Top Navbar is visible above ALL pages
  return (
    <div className="app-container">
      <Navbar
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isDark={isDark}
        setIsDark={setIsDark}
        handleLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className={`app-body-layout ${sidebarOpen ? 'sidebar-active' : 'sidebar-hidden'}`}>
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          currentUser={currentUser}
        />

        <div className={`main-wrapper ${sidebarOpen ? 'with-sidebar-open' : 'with-sidebar-closed'}`}>
          <main className="content-body">
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/login" element={<Navigate to="/dashboard" replace />} />
                  <Route
                    path="/dashboard"
                    element={
                      <DashboardSection
                        setActiveTab={setActiveTab}
                        currentUser={currentUser}
                        onRoute={handleRouteFromDashboard}
                      />
                    }
                  />
                  {/* Map section routes */}
                  <Route
                    path="/directory"
                    element={<MapSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} />}
                  />
                  <Route path="/directory/:spotId" element={<SpotDetailPage />} />
                  <Route path="/saved" element={<SavedPlacesPage />} />
                  <Route element={<GuideMapSection />}>
                    <Route path="/guidemap" element={<GuideMapCanvas />} />
                    <Route path="/explore" element={<ExploreNearby />} />
                  </Route>
                  <Route path="/schedule" element={<ScheduleSection />} />
                  <Route
                    path="/contacts"
                    element={<ContactsSection setActiveTab={setActiveTab} currentUser={currentUser} />}
                  />
                  <Route
                    path="/helpdesk"
                    element={<StudentInquiryForm currentUser={currentUser} />}
                  />
                  <Route path="/github" element={<GitHubProfileViewer />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      </div>

      {/* Ambient background glow blobs */}
      <div className="bg-glow-blob blob-1" />
      <div className="bg-glow-blob blob-2" />
      <div className="bg-glow-blob blob-3" />

      {/* Global Toast Shelf */}
      <ToastContainer />
    </div>
  );
}
