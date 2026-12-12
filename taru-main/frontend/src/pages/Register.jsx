import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Building2, CalendarCheck2, CheckCircle2,
  Eye, EyeOff, Mail, Mic, Phone, ShieldCheck, User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { Field } from '../components/ui';

const ROLES = [
  {
    value: 'MEMBER', icon: UserIcon,
    name: 'Member',
    desc: 'Join communities, RSVP to events, post in the feed.',
  },
  {
    value: 'EVENT_ORGANISER', icon: CalendarCheck2,
    name: 'Event Organiser',
    desc: 'Create and manage events with ticketing & analytics.',
  },
  {
    value: 'COMMUNITY_MANAGER', icon: Building2,
    name: 'Community Manager',
    desc: 'Create communities, manage members and content.',
  },
  {
    value: 'MODERATOR', icon: ShieldCheck,
    name: 'Moderator',
    desc: 'Review reported posts and keep spaces welcoming.',
  },
];

const NAME_RE = /^[A-Za-z ]{2,100}$/;
const PHONE_RE = /^\d{10}$/;

export function passwordChecks(pw) {
  return {
    len: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

export function strengthOf(pw) {
  const c = passwordChecks(pw);
  return Object.values(c).filter(Boolean).length;
}

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'MEMBER', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const checks = useMemo(() => passwordChecks(form.password), [form.password]);
  const strength = strengthOf(form.password);

  const validateStep1 = () => {
    const e = {};
    if (!NAME_RE.test(form.name.trim())) {
      e.name = form.name.trim() ? 'Only letters and spaces (2–100 characters)' : 'Name is required';
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      e.email = form.email.trim() ? 'Please enter a valid email address' : 'Email is required';
    }
    if (!PHONE_RE.test(form.phone.trim())) {
      e.phone = form.phone.trim() ? 'Phone must be exactly 10 digits' : 'Phone number is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    const missing = Object.entries(checks).filter(([, ok]) => !ok);
    if (!form.password || missing.length) {
      e.password = 'Password must include 8+ chars with upper, lower, digit and a special character';
    }
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => (validateStep1() ? setStep(2) : null);
  const back = () => { setStep(1); setErrors({}); };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setBusy(true);
    setServerError(null);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phoneNumber: form.phone.trim(),
        role: form.role,
        password: form.password,
      });
      toast({
        type: 'success',
        title: 'Registration successful!',
        message: 'Welcome to Sangam — let’s get you set up.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.details) {
        setErrors((old) => ({ ...old, name: err.details.name, email: err.details.email, phone: err.details.phoneNumber, password: err.details.password }));
      }
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div>
          <div className="row" style={{ gap: 10 }}>
            <span className="brand-mark" style={{ background: 'rgba(255,255,255,0.14)', boxShadow: 'none' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="7" cy="8" r="3" /><circle cx="17" cy="8" r="3" /><circle cx="12" cy="17" r="3" />
                <path d="M9.4 9.6 11 14M14.6 9.6 13 14M9.4 9.6h5.2M11 14l1 3" />
              </svg>
            </span>
            <strong style={{ fontSize: '1.2rem' }}>Sangam</strong>
          </div>
          <h2>Join your community in two quick steps.</h2>
          <p>Tell us about yourself, pick the role that fits, and you’re in. No credit card, no waitlist.</p>
        </div>
        <figure className="auth-quote">
          <p>“The Design Sprint Workshop sold out in a day — 40 creatives, one room, zero awkward silences.”</p>
          <footer>— Organisers on Sangam</footer>
        </figure>
      </aside>

      <main className="auth-main">
        <div className="auth-card fade-up">
          <div className="auth-step-head">
            <div style={{ flex: 1 }}>
              <h1>{step === 1 ? 'Create your account' : 'Almost there'}</h1>
              <p className="auth-sub" style={{ marginBottom: 0 }}>
                {step === 1 ? 'Step 1 of 2 · your details' : 'Step 2 of 2 · role & password'}
              </p>
            </div>
            <div className="step-dots" aria-hidden="true">
              <span className={step === 1 ? 'on' : ''} />
              <span className={step === 2 ? 'on' : ''} />
            </div>
          </div>

          {serverError && (
            <div className="alert alert-error mb-2" role="alert">
              <AlertTriangle size={18} />
              <div><strong>Could not register</strong><div className="small">{serverError}</div></div>
            </div>
          )}

          {step === 1 ? (
            <form
              className="stack"
              style={{ gap: 16 }}
              onSubmit={(e) => { e.preventDefault(); next(); }}
            >
              <Field label="Full name" required error={errors.name}>
                <div className="input-wrap">
                  <span className="input-icon-left"><UserIcon size={16} /></span>
                  <input
                    className={`input ${errors.name ? 'has-error' : ''}`}
                    value={form.name}
                    onChange={set('name')}
                    placeholder="e.g. Ananya Iyer"
                    autoComplete="name"
                  />
                </div>
              </Field>

              <Field label="Email address" required error={errors.email}>
                <div className="input-wrap">
                  <span className="input-icon-left"><Mail size={16} /></span>
                  <input
                    className={`input ${errors.email ? 'has-error' : ''}`}
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
              </Field>

              <Field label="Mobile number" required error={errors.phone} hint="Exactly 10 digits — used for login too.">
                <div className="input-wrap">
                  <span className="input-icon-left"><Phone size={16} /></span>
                  <input
                    className={`input ${errors.phone ? 'has-error' : ''}`}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))}
                    placeholder="9876543210"
                    autoComplete="tel"
                  />
                </div>
              </Field>

              <div className="row-between" style={{ marginTop: 6 }}>
                <span className="small faint">
                  Already registered? <Link to="/login" className="link-inline">Sign in</Link>
                </span>
                <button className="btn btn-primary" type="submit">
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </form>
          ) : (
            <form className="stack" style={{ gap: 16 }} onSubmit={submit}>
              <Field label="I’m joining as a…" required>
                <div className="role-options" role="radiogroup" aria-label="Choose your role">
                  {ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      role="radio"
                      aria-checked={form.role === r.value}
                      className={`role-option ${form.role === r.value ? 'on' : ''}`}
                      onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                    >
                      <span className="ro-name"><r.icon size={16} /> {r.name}</span>
                      <span className="ro-desc">{r.desc}</span>
                    </button>
                  ))}
                </div>
              </Field>

              <Field
                label="Create a password"
                required
                error={errors.password}
                hint="Minimum 8 characters with an uppercase letter, lowercase letter, digit and special character."
              >
                <div className="input-wrap">
                  <input
                    className={`input ${errors.password ? 'has-error' : ''}`}
                    type={showPw ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                  <button type="button" className="icon-btn suffix-btn" onClick={() => setShowPw((s) => !s)} aria-label="Toggle password visibility">
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {form.password && (
                  <>
                    <div className={`pw-meter is-${strength}`} aria-hidden="true">
                      <span /><span /><span /><span />
                    </div>
                    <div className="pw-hint">
                      {strength < 4 ? (
                        <span className="faint">
                          {Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => ({
                            len: 'too short', upper: 'need uppercase', lower: 'need lowercase',
                            digit: 'need a number', special: 'need a special character',
                          })[k]).join(' · ')}
                        </span>
                      ) : (
                        <span className="ok">Strong password <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /></span>
                      )}
                    </div>
                  </>
                )}
              </Field>

              <Field label="Confirm password" required error={errors.confirm}>
                <input
                  className={`input ${errors.confirm ? 'has-error' : ''}`}
                  type={showPw ? 'text' : 'password'}
                  value={form.confirm}
                  onChange={set('confirm')}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                />
              </Field>

              <div className="row-between" style={{ marginTop: 6 }}>
                <button className="btn btn-ghost" type="button" onClick={back} disabled={busy}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button className="btn btn-primary" type="submit" disabled={busy}>
                  {busy ? 'Creating account…' : 'Create my account'}
                  {!busy && <CheckCircle2 size={16} />}
                </button>
              </div>
            </form>
          )}

          <p className="small faint text-center" style={{ marginTop: 18 }}>
            <Mic size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> By joining you agree to keep
            every community respectful and welcoming.
          </p>
        </div>
      </main>
    </div>
  );
}
