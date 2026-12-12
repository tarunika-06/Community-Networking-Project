import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, LogIn, Mail, Sparkles, User as UserIcon } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { Field } from '../components/ui';

const DEMOS = [
  { label: 'Admin', icon: UserIcon, email: 'admin@example.com', pw: 'Admin@123' },
  { label: 'Organiser', icon: Sparkles, email: 'rahul@example.com', pw: 'Organiser@123' },
  { label: 'Member', icon: UserIcon, email: 'vikram@example.com', pw: 'Member@123' },
];

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user = await login(identifier.trim(), password);
      toast({
        type: 'success',
        title: `Welcome back, ${user.name.split(' ')[0]}!`,
        message: 'You’re signed in.',
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const quickFill = (d) => {
    setIdentifier(d.email);
    setPassword(d.pw);
    setError(null);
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
          <h2>Good to see you again.</h2>
          <p>Your communities, events and conversations are waiting.</p>
        </div>
        <figure className="auth-quote">
          <p>“I joined for one meetup and stayed for the people. Sangam makes it feel like your whole city is one big community.”</p>
          <footer>— Meera N., member since 2025</footer>
        </figure>
      </aside>

      <main className="auth-main">
        <div className="auth-card fade-up">
          <h1>Sign in</h1>
          <p className="auth-sub">
            New here?{' '}
            <Link to="/register" className="link-inline">Create a free account</Link>
          </p>

          <div className="demo-quick mb-2" role="group" aria-label="Demo accounts">
            <span className="small faint" style={{ alignSelf: 'center' }}>Try a demo:</span>
            {DEMOS.map((d) => (
              <button key={d.label} type="button" onClick={() => quickFill(d)} title={`Fill in ${d.label.toLowerCase()} credentials`}>
                <d.icon size={13} /> {d.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="alert alert-error mb-2" role="alert">
              <AlertTriangle size={18} />
              <div><strong>Sign-in failed</strong><div className="small">{error}</div></div>
            </div>
          )}

          <form onSubmit={submit} className="stack" style={{ gap: 16 }}>
            <Field label="Email or mobile number" required>
              <div className="input-wrap">
                <span className="input-icon-left"><Mail size={16} /></span>
                <input
                  className="input"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9876543210"
                  autoComplete="username"
                  required
                />
              </div>
            </Field>

            <Field label="Password" required>
              <div className="input-wrap">
                <input
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="icon-btn suffix-btn"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>

            <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy || !identifier || !password}>
              {busy ? 'Signing in…' : 'Sign in'}
              {!busy && <LogIn size={17} />}
            </button>
          </form>

          <p className="small faint text-center" style={{ marginTop: 18 }}>
            Demo passwords follow the pattern in the README · roles include Admin, Organiser, Member
          </p>
        </div>
      </main>
    </div>
  );
}
