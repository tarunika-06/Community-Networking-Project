import { useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Phone, RefreshCw, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { put } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { fmtDate, roleLabel } from '../lib/format';
import { Avatar, Field, PageHead, RoleBadge } from '../components/ui';

const NAME_RE = /^[A-Za-z ]{2,100}$/;
const PHONE_RE = /^\d{10}$/;

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!NAME_RE.test(name.trim())) errs.name = 'Only letters and spaces (2–100 characters)';
    if (!PHONE_RE.test(phone.trim())) errs.phone = 'Phone must be exactly 10 digits';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const updated = await put('/api/users/profile', { name: name.trim(), phoneNumber: phone.trim() });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2600);
      toast({ type: 'success', title: 'Profile updated' });
      void updated;
    } catch (err) {
      toast({ type: 'error', title: 'Could not update profile', message: err.message });
      if (err.details) setErrors((old) => ({ ...old, name: err.details.name, phone: err.details.phoneNumber }));
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 940 }}>
        <PageHead title="My profile" sub="Your identity across the platform — shown to members, organisers and moderators." />

        <div className="split" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px' }}>
          <div className="stack">
            <div className="card card-pad">
              <div className="row" style={{ gap: 18, marginBottom: 22 }}>
                <Avatar name={user.name} id={user.id} size="xl" />
                <div>
                  <h2 style={{ fontSize: '1.45rem' }}>{user.name}</h2>
                  <div className="row wrap mt-1" style={{ gap: 8 }}>
                    <RoleBadge role={user.role} />
                    <span className="badge badge-success"><span className="dot" /> Active member</span>
                  </div>
                </div>
              </div>

              <form onSubmit={submit} className="stack" style={{ gap: 16 }}>
                <Field label="Full name" required error={errors.name}>
                  <div className="input-wrap">
                    <span className="input-icon-left"><UserIcon size={16} /></span>
                    <input className={`input ${errors.name ? 'has-error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} style={{ paddingLeft: 40 }} />
                  </div>
                </Field>
                <Field label="Mobile number" required error={errors.phone}>
                  <div className="input-wrap">
                    <span className="input-icon-left"><Phone size={16} /></span>
                    <input className={`input ${errors.phone ? 'has-error' : ''}`} value={phone} inputMode="numeric" maxLength={10} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} style={{ paddingLeft: 40 }} />
                  </div>
                </Field>
                <div className="row" style={{ gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={busy || saved}>
                    {saved ? <CheckCircle2 size={16} /> : busy ? <RefreshCw className="spinner" size={16} /> : <Save size={16} />}
                    {saved ? 'Saved!' : busy ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="stack">
            <div className="card card-pad">
              <span className="section-label">Account details</span>
              <div className="kv">
                <span className="kv-icon"><Mail size={18} /></span>
                <div>
                  <div className="kv-label">Email (login ID)</div>
                  <div className="kv-value">{user.email}</div>
                </div>
              </div>
              <div className="kv">
                <span className="kv-icon"><KeyRound size={18} /></span>
                <div>
                  <div className="kv-label">Member since</div>
                  <div className="kv-value">{fmtDate(user.createdDate)}</div>
                </div>
              </div>
              <div className="kv">
                <span className="kv-icon"><ShieldCheck size={18} /></span>
                <div>
                  <div className="kv-label">Role</div>
                  <div className="kv-value">{roleLabel(user.role)}</div>
                </div>
              </div>
              {user.lastLogin && (
                <div className="kv">
                  <span className="kv-icon"><RefreshCw size={18} /></span>
                  <div>
                    <div className="kv-label">Last login</div>
                    <div className="kv-value">{fmtDate(user.lastLogin)}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="card card-pad" style={{ background: 'var(--grad-soft)', borderColor: 'var(--brand-100)' }}>
              <span className="section-label" style={{ marginBottom: 8 }}>Good to know</span>
              <p className="small muted">
                Your email and phone are used to sign in. Email cannot be changed here — contact an admin
                for account-level changes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
