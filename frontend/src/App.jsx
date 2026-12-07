
import React, { useEffect, useState } from 'react';

import {
  Shield,
  Eye,
  EyeOff,
  Moon,
  Sun,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
  ScanEye,
  RadioTower,
  ShieldCheck,
  LogOut
} from 'lucide-react';

import { signup, verify, login, getMe } from './api';
import { translations } from './translations';

const emptySignup = {
  first_name: '',
  last_name: '',
  cnic: '',
  phone: '',
  email: '',
  password: '',
  confirm_password: ''
};
// CNIC: 12345-1234567-1
function formatCNIC(value) {
  const digits = value.replace(/\D/g, '').slice(0, 13);

  if (digits.length <= 5) return digits;

  if (digits.length <= 12) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

// Pakistani mobile: 0300-1234567
function formatPhone(value) {
  let digits = value.replace(/\D/g, '');

  // Handle pasted international Pakistani numbers
  if (digits.startsWith('0092')) {
    digits = '0' + digits.slice(4);
  } else if (digits.startsWith('92')) {
    digits = '0' + digits.slice(2);
  }

  digits = digits.slice(0, 11);

  if (digits.length <= 4) return digits;

  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

// Convert local Pakistani number to Twilio format
function normalizePhone(value) {
  const digits = value.replace(/\D/g, '');

  if (digits.startsWith('92')) {
    return `+${digits}`;
  }

  if (digits.startsWith('0')) {
    return `+92${digits.slice(1)}`;
  }

  return `+92${digits}`;
}
// IMPORTANT: Keep Field outside App.
// This prevents input fields from remounting on every keystroke.
function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  required = true,
  autoComplete,
  showPassword = false
}) {
  const [visible, setVisible] = useState(false);

  const inputType =
    showPassword && visible ? 'text' : type;

  return (
    <label className="field">
      <span>{label}</span>

      <div className={showPassword ? 'password-input-wrap' : ''}>
        <input
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          maxLength={showPassword ? undefined : undefined}
        />

        {showPassword && (
          <button
            type="button"
            className="password-toggle"
            onClick={() => setVisible((old) => !old)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            title={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        )}
      </div>
    </label>
  );
}

function App() {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('dark');
  const [page, setPage] = useState('welcome');

  const [form, setForm] = useState(emptySignup);

  const [codes, setCodes] = useState({
    email_otp: '',
    phone_otp: ''
  });

  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const t = translations[lang];
  const rtl = lang === 'ur';

  // Language and direction settings
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  }, [lang, rtl]);

  // Update signup form
  const update = (key, value) => {
    setForm((old) => ({
      ...old,
      [key]: value
    }));
  };

  // Clear notifications
  const clearMessages = () => {
    setMessage('');
    setError('');
  };

  // Navigate between screens
  const go = (next) => {
    clearMessages();
    setPage(next);
  };

  // SIGNUP
  async function submitSignup(e) {
    e.preventDefault();
    clearMessages();

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const signupData = {
        ...form,
        cnic: form.cnic.replace(/\D/g, ''),
        phone: normalizePhone(form.phone)
      };
      
      const result = await signup(signupData);

      setEmail(result.email);
      setCodes({
        email_otp: '',
        phone_otp: ''
      });

      setMessage(result.message);
      setPage('verify');

    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');

    } finally {
      setBusy(false);
    }
  }

  // VERIFY EMAIL AND PHONE OTP
  async function submitVerify(e) {
    e.preventDefault();
    clearMessages();

    setBusy(true);

    try {
      const result = await verify({
        email,
        ...codes
      });

      setToken(result.access_token);
      setUser(result.user);
      setPage('dashboard');
      setMessage(t.success);

    } catch (err) {
      setError(err.message || 'OTP verification failed.');

    } finally {
      setBusy(false);
    }
  }

  // LOGIN
  async function submitLogin(e) {
    e.preventDefault();
    clearMessages();

    setBusy(true);

    try {
      const result = await login({
        identifier,
        password
      });

      setToken(result.access_token);
      setUser(result.user);
      setPage('dashboard');

    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');

    } finally {
      setBusy(false);
    }
  }

  // RESTORE EXISTING SESSION
  async function restoreSession() {
    const saved = localStorage.getItem('sentinel_token');

    if (!saved) return;

    try {
      const profile = await getMe(saved);

      setToken(saved);
      setUser(profile);
      setPage('dashboard');

    } catch (err) {
      localStorage.removeItem('sentinel_token');
    }
  }

  useEffect(() => {
    restoreSession();
  }, []);

  // Save authentication token
  useEffect(() => {
    if (token) {
      localStorage.setItem('sentinel_token', token);
    }
  }, [token]);

  // LOGOUT
  function signOut() {
    localStorage.removeItem('sentinel_token');

    setToken('');
    setUser(null);

    setPassword('');
    setIdentifier('');

    setForm(emptySignup);

    go('welcome');
  }

  return (
    <div className={`app ${theme}`} dir={rtl ? 'rtl' : 'ltr'}>

      {/* TOP NAVIGATION */}
      <header className="topbar">

        <button
          className="brand"
          onClick={() => go('welcome')}
          aria-label="Sentinel AI home"
        >
          <span className="brand-mark">
            <Shield size={21} strokeWidth={2.2} />
            <span className="brand-eye">
              <Eye size={10} />
            </span>
          </span>

          <span className="brand-name">
            SENTINEL <b>AI</b>
          </span>
        </button>

        <div className="top-actions">

          <span className="secure-label">
            <span className="live-dot" />
            {t.secure}
          </span>

          {/* LANGUAGE SELECTOR */}
          <div className="language-wrap">

            <select
              aria-label={t.language}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">EN · English</option>
              <option value="es">ES · Español</option>
              <option value="ur">UR · اردو</option>
            </select>

            <ChevronDown size={13} />

          </div>

          {/* DARK / LIGHT THEME */}
          <button
            className="icon-button"
            title={t.theme}
            onClick={() =>
              setTheme(theme === 'dark' ? 'light' : 'dark')
            }
          >
            {theme === 'dark' ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}
          </button>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-shell">

        {/* WELCOME SCREEN */}
        {page === 'welcome' && (

          <section className="welcome split-enter">

            {/* LEFT VISUAL PANEL */}
            <div className="visual-panel">

              <div className="visual-grid" />

              <div className="orb orb-one" />
              <div className="orb orb-two" />

              <div className="scan-ring ring-one" />
              <div className="scan-ring ring-two" />

              <div className="visual-content">

                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  {t.platform}
                </div>

                <div className="hero-emblem">
                  <Shield size={76} strokeWidth={1.1} />
                  <Eye size={31} className="emblem-eye" />
                </div>

                <h1>{t.welcome}</h1>

                <p>{t.description}</p>

                <div className="feature-stack">

                  <div>
                    <ScanEye size={17} />
                    <span>{t.feature1}</span>
                  </div>

                  <div>
                    <ShieldCheck size={17} />
                    <span>{t.feature2}</span>
                  </div>

                  <div>
                    <RadioTower size={17} />
                    <span>{t.feature3}</span>
                  </div>

                </div>

                <div className="visual-footer">
                  <span>SA / 01</span>
                  <span>INTELLIGENCE · SECURITY · RESPONSE</span>
                </div>

              </div>
            </div>

            {/* RIGHT ACTION PANEL */}
            <div className="action-panel">

              <div className="action-inner">

                <div className="mini-mark">
                  <Shield size={22} />
                </div>

                <div className="eyebrow">
                  {t.secure}
                </div>

                <h2>{t.tagline}</h2>

                <p className="muted">
                  {t.welcomeSub}
                </p>

                <div className="action-buttons">

                  <button
                    className="primary-button"
                    onClick={() => go('signup')}
                  >
                    {t.signUp}
                    <ArrowRight size={17} />
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => go('login')}
                  >
                    {t.login}
                    <ArrowRight size={17} />
                  </button>

                </div>

                <div className="panel-foot">
                  <LockKeyhole size={13} />
                  Protected access · Sentinel AI
                </div>

              </div>
            </div>

          </section>
        )}

        {/* SIGNUP SCREEN */}
        {page === 'signup' && (

          <section className="auth-layout">

            <div className="auth-aside">

              <div className="aside-icon">
                <Shield size={34} />
              </div>

              <div className="eyebrow">
                {t.platform}
              </div>

              <h1>{t.welcome}</h1>

              <p>{t.description}</p>

              <div className="aside-rule" />

            </div>

            <div className="form-panel">

              <button
                className="back-link"
                onClick={() => go('welcome')}
              >
                <ArrowLeft size={15} />
                {t.back}
              </button>

              <div className="eyebrow">
                {t.secure}
              </div>

              <h2>{t.signupTitle}</h2>

              <p className="muted">
                {t.tagline}
              </p>

              <form
                onSubmit={submitSignup}
                className="form-grid"
              >

                <Field
                  label={t.first}
                  value={form.first_name}
                  onChange={(v) => update('first_name', v)}
                  autoComplete="given-name"
                />

                <Field
                  label={t.last}
                  value={form.last_name}
                  onChange={(v) => update('last_name', v)}
                  autoComplete="family-name"
                />

<Field
  label={t.cnic}
  value={form.cnic}
  onChange={(v) => update('cnic', formatCNIC(v))}
  placeholder="12345-1234567-1"
/>

<Field
  label={t.phone}
  value={form.phone}
  onChange={(v) => update('phone', formatPhone(v))}
  placeholder="0300-1234567"
  type="tel"
  autoComplete="tel"
/>

                <Field
                  label={t.email}
                  value={form.email}
                  onChange={(v) => update('email', v)}
                  type="email"
                  autoComplete="email"
                />

                <div />

                <Field
  label={t.password}
  value={form.password}
  onChange={(v) => update('password', v)}
  type="password"
  placeholder={t.passwordHint}
  autoComplete="new-password"
  showPassword
/>

<Field
  label={t.confirm}
  value={form.confirm_password}
  onChange={(v) => update('confirm_password', v)}
  type="password"
  autoComplete="new-password"
  showPassword
/>

                <div className="full-width">

                  <button
                    className="primary-button full"
                    disabled={busy}
                  >
                    {busy ? t.loading : t.create}
                    <ArrowRight size={17} />
                  </button>

                </div>

              </form>

              <p className="switch-line">
                {t.switchLogin}{' '}

                <button onClick={() => go('login')}>
                  {t.login}
                </button>
              </p>

            </div>
          </section>
        )}

        {/* OTP VERIFICATION SCREEN */}
        {page === 'verify' && (

          <section className="center-stage">

            <div className="verify-card">

              <div className="verify-icon">
                <ShieldCheck size={31} />
              </div>

              <div className="eyebrow">
                {t.secure}
              </div>

              <h2>{t.verifyTitle}</h2>

              <p className="muted">
                {t.verifySub}
              </p>

              <p className="sent-to">
                {email}
              </p>

              <form
                onSubmit={submitVerify}
                className="stack-form"
              >

                <Field
                  label={t.emailCode}
                  value={codes.email_otp}
                  onChange={(v) =>
                    setCodes((s) => ({
                      ...s,
                      email_otp: v.replace(/\D/g, '').slice(0, 6)
                    }))
                  }
                  placeholder="000000"
                />

                <Field
                  label={t.phoneCode}
                  value={codes.phone_otp}
                  onChange={(v) =>
                    setCodes((s) => ({
                      ...s,
                      phone_otp: v.replace(/\D/g, '').slice(0, 6)
                    }))
                  }
                  placeholder="000000"
                />

                <button
                  className="primary-button full"
                  disabled={busy}
                >
                  {busy ? t.loading : t.verify}
                  <ArrowRight size={17} />
                </button>

              </form>

              <button
                className="back-link centered"
                onClick={() => go('signup')}
              >
                <ArrowLeft size={15} />
                {t.back}
              </button>

            </div>
          </section>
        )}

        {/* LOGIN SCREEN */}
        {page === 'login' && (

          <section className="center-stage">

            <div className="login-card">

              <div className="verify-icon">
                <Shield size={30} />
              </div>

              <div className="eyebrow">
                {t.secure}
              </div>

              <h2>{t.loginTitle}</h2>

              <p className="muted">
                {t.welcomeSub}
              </p>

              <form
                onSubmit={submitLogin}
                className="stack-form"
              >

                <Field
                  label={t.identifier}
                  value={identifier}
                  onChange={setIdentifier}
                  autoComplete="username"
                />

<Field
  label={t.password}
  value={password}
  onChange={setPassword}
  type="password"
  autoComplete="current-password"
  showPassword
/>

                <button
                  className="primary-button full"
                  disabled={busy}
                >
                  {busy ? t.loading : t.login}
                  <ArrowRight size={17} />
                </button>

              </form>

              <p className="switch-line">
                {t.switchSignup}{' '}

                <button onClick={() => go('signup')}>
                  {t.signUp}
                </button>
              </p>

              <button
                className="back-link centered"
                onClick={() => go('welcome')}
              >
                <ArrowLeft size={15} />
                {t.back}
              </button>

            </div>
          </section>
        )}

        {/* DASHBOARD */}
        {page === 'dashboard' && (

          <section className="dashboard">

            <div className="dashboard-head">

              <div>

                <div className="eyebrow">
                  {t.platform}
                </div>

                <h1>{t.dashboard}</h1>

                <p className="muted">
                  {t.dashboardSub}
                </p>

              </div>

              <button
                className="secondary-button logout"
                onClick={signOut}
              >
                <LogOut size={16} />
                {t.logout}
              </button>

            </div>

            <div className="welcome-user">

              <div className="user-avatar">
                {user?.first_name?.[0] || 'S'}
              </div>

              <div>

                <span className="muted small">
                  SIGNED IN AS
                </span>

                <h2>
                  {user
                    ? `${user.first_name} ${user.last_name}`
                    : 'Sentinel User'}
                </h2>

                <p className="muted">
                  {user?.email}
                </p>

              </div>

              <span className="verified-pill">
                <ShieldCheck size={14} />
                VERIFIED
              </span>

            </div>

            <div className="dashboard-grid">

              <div className="dash-tile">
                <ScanEye />
                <span>LIVE MONITORING</span>
                <strong>Ready for setup</strong>
                <small>Camera feeds will appear here</small>
              </div>

              <div className="dash-tile">
                <ShieldCheck />
                <span>ALERT REVIEW</span>
                <strong>Human confirmation</strong>
                <small>Review potential events</small>
              </div>

              <div className="dash-tile">
                <RadioTower />
                <span>RESPONSE CENTER</span>
                <strong>Standby</strong>
                <small>Response workflows placeholder</small>
              </div>

            </div>

          </section>
        )}

        {/* SUCCESS AND ERROR MESSAGES */}
        {(error || message) && (

          <div
            className={`toast ${error ? 'error' : 'success'}`}
            role="status"
          >
            {error || message}
          </div>

        )}

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <span>© 2026 SENTINEL AI</span>
        <span>BUILT FOR A SAFER TOMORROW</span>
      </footer>

    </div>
  );
}

export default App;
