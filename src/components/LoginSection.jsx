import { useState } from 'react';
import { useToast } from '../context/useToast';

export default function LoginSection({
  email,
  setEmail,
  password,
  setPassword,
  loginError,
  handleLogin,
  onLogin,
  rememberMe,
  setRememberMe
}) {
  const toast = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  const [signInData, setSignInData] = useState({
    email: email || '',
    password: password || '',
    rememberMe: rememberMe ?? false
  });

  const [signUpData, setSignUpData] = useState({
    fullName: '',
    rollNumber: '',
    department: 'cse',
    year: '1',
    email: '',
    password: ''
  });

  const [formErrors, setFormErrors] = useState({});

  const handleSignInChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setSignInData((prev) => ({
      ...prev,
      [name]: fieldValue
    }));

    if (name === 'email' && setEmail) setEmail(fieldValue);
    if (name === 'password' && setPassword) setPassword(fieldValue);
    if (name === 'rememberMe' && setRememberMe) setRememberMe(fieldValue);

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSignUpChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setSignUpData((prev) => ({
      ...prev,
      [name]: fieldValue
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateSignIn = () => {
    const errors = {};
    if (!signInData.email.trim()) {
      errors.email = 'University email is required.';
    } else if (!/\S+@\S+\.\S+/.test(signInData.email)) {
      errors.email = 'Please enter a valid university email address.';
    }

    if (!signInData.password) {
      errors.password = 'Password is required.';
    } else if (signInData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    return errors;
  };

  const validateSignUp = () => {
    const errors = {};
    if (!signUpData.fullName.trim()) {
      errors.fullName = 'Full Name is required.';
    }
    if (!signUpData.rollNumber.trim()) {
      errors.rollNumber = 'Roll number is required.';
    }
    if (!signUpData.email.trim()) {
      errors.email = 'University email is required.';
    } else if (!/\S+@\S+\.\S+/.test(signUpData.email)) {
      errors.email = 'Please enter a valid university email address.';
    }
    if (!signUpData.password) {
      errors.password = 'Password is required.';
    } else if (signUpData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }
    return errors;
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    const errors = validateSignIn();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});

    if (onLogin) {
      onLogin(signInData);
    } else if (handleLogin) {
      handleLogin(signInData);
    }
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    const errors = validateSignUp();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});

    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    if (existingUsers.some((u) => u.email.toLowerCase() === signUpData.email.trim().toLowerCase())) {
      setFormErrors({ email: 'This email is already registered in our directory.' });
      return;
    }

    const newUser = {
      fullName: signUpData.fullName.trim(),
      rollNumber: signUpData.rollNumber.trim(),
      department: signUpData.department,
      year: signUpData.year,
      email: signUpData.email.trim(),
      password: signUpData.password
    };

    existingUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(existingUsers));

    setSignUpSuccess(true);
    setTimeout(() => {
      setSignUpSuccess(false);
      setSignInData((prev) => ({
        ...prev,
        email: newUser.email,
        password: newUser.password
      }));
      if (setEmail) setEmail(newUser.email);
      if (setPassword) setPassword(newUser.password);
      setIsSignUp(false);
    }, 1500);
  };

  const handleAutofillDemo = () => {
    const demoCredentials = {
      email: 'student@chitkara.edu.in',
      password: 'password123',
      rememberMe: true
    };
    setSignInData(demoCredentials);
    if (setEmail) setEmail(demoCredentials.email);
    if (setPassword) setPassword(demoCredentials.password);
    if (setRememberMe) setRememberMe(true);
    setFormErrors({});
  };

  return (
    <div className="login-container">
      <div className="login-background-overlay-text">
        <h1 className="login-bg-title">CHITKARA UNIVERSITY</h1>
        <p className="login-bg-subtitle">CAMPUS INTEGRATED DIRECTORY & TIMETABLE PORTAL</p>
      </div>

      <div className="glass-card login-card">
        <div className="login-header">
          <div className="login-badge">
            <span className="badge-spark">✨</span> Campus Guide & Directory
          </div>
          <h2 className="login-title">{isSignUp ? 'Create Account' : 'Welcome back'}</h2>
          <p className="login-subtitle">
            {isSignUp
              ? 'Join our community network to access academic schedules and map directions.'
              : 'Sign in to access class timetables, academic blocks, and curfew timings.'}
          </p>
        </div>

        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab-btn ${!isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(false);
              setFormErrors({});
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            Sign In
          </button>
          <button
            type="button"
            className={`login-tab-btn ${isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(true);
              setFormErrors({});
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
            Sign Up
          </button>
        </div>

        {isSignUp ? (
          signUpSuccess ? (
            <div className="form-success-banner" style={{ textAlign: 'center', justifyContent: 'center', margin: '1.5rem 0' }}>
              ✓ Account created successfully! Redirecting to login...
            </div>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="login-form" noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  className={`form-input ${formErrors.fullName ? 'has-error' : ''}`}
                  placeholder="e.g. John Doe"
                  value={signUpData.fullName}
                  onChange={handleSignUpChange}
                />
                {formErrors.fullName && (
                  <span className="field-error-text">⚠ {formErrors.fullName}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rollNumber">Roll Number</label>
                <input
                  id="rollNumber"
                  name="rollNumber"
                  type="text"
                  className={`form-input ${formErrors.rollNumber ? 'has-error' : ''}`}
                  placeholder="221099XXXX"
                  value={signUpData.rollNumber}
                  onChange={handleSignUpChange}
                />
                {formErrors.rollNumber && (
                  <span className="field-error-text">⚠ {formErrors.rollNumber}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="department">Department</label>
                  <select
                    id="department"
                    name="department"
                    className="form-input"
                    value={signUpData.department}
                    onChange={handleSignUpChange}
                    style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', outline: 'none' }}
                  >
                    <option value="cse">CSE</option>
                    <option value="aiml">AIML</option>
                    <option value="bca">BCA</option>
                    <option value="electric">Electric</option>
                    <option value="mba">MBA</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="year">Year</label>
                  <select
                    id="year"
                    name="year"
                    className="form-input"
                    value={signUpData.year}
                    onChange={handleSignUpChange}
                    style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', outline: 'none' }}
                  >
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-email">University Email</label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  className={`form-input ${formErrors.email ? 'has-error' : ''}`}
                  placeholder="student@chitkara.edu.in"
                  value={signUpData.email}
                  onChange={handleSignUpChange}
                />
                {formErrors.email && (
                  <span className="field-error-text">⚠ {formErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-password">Account Password</label>
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  className={`form-input ${formErrors.password ? 'has-error' : ''}`}
                  placeholder="••••••••"
                  value={signUpData.password}
                  onChange={handleSignUpChange}
                />
                {formErrors.password && (
                  <span className="field-error-text">⚠ {formErrors.password}</span>
                )}
              </div>

              <button type="submit" className="btn-submit login-submit-btn">
                Register Account →
              </button>
            </form>
          )
        ) : (
          <form onSubmit={handleSignInSubmit} className="login-form" noValidate>
            {loginError && (
              <div className="login-error-alert">
                ⚠ {loginError}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="signin-email">University Email</label>
              <input
                id="signin-email"
                name="email"
                type="email"
                className={`form-input ${formErrors.email ? 'has-error' : ''}`}
                placeholder="student@chitkara.edu.in"
                value={signInData.email}
                onChange={handleSignInChange}
              />
              {formErrors.email && (
                <span className="field-error-text">⚠ {formErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signin-password">Account Password</label>
              <input
                id="signin-password"
                name="password"
                type="password"
                className={`form-input ${formErrors.password ? 'has-error' : ''}`}
                placeholder="••••••••"
                value={signInData.password}
                onChange={handleSignInChange}
              />
              {formErrors.password && (
                <span className="field-error-text">⚠ {formErrors.password}</span>
              )}
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={signInData.rememberMe}
                  onChange={handleSignInChange}
                />
                Keep me signed in
              </label>
              <a
                href="#"
                className="forgot-password"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info('Password recovery link has been sent to your university email!');
                }}
              >
                Forgot password?
              </a>
            </div>

            <button type="submit" className="btn-submit login-submit-btn">
              Access Dashboard →
            </button>
          </form>
        )}

        <div className="demo-credentials-box">
          {isSignUp ? (
            <div className="demo-note">
              <strong>💡 Quick Sign Up Note:</strong>
              <p>Use your university email address. You will be able to log in instantly after registration.</p>
            </div>
          ) : (
            <>
              <div className="demo-credentials-header">
                <strong>🔑 Demo Account Credentials</strong>
                <button
                  type="button"
                  className="quick-autofill-btn"
                  onClick={handleAutofillDemo}
                  title="Autofill Demo Account"
                >
                  ⚡ Autofill
                </button>
              </div>
              <div className="demo-credentials-content">
                <span>Email: <code>student@chitkara.edu.in</code></span>
                <span>Password: <code>password123</code></span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
