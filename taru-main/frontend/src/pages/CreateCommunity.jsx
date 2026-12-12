import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Lock, Users } from 'lucide-react';
import { post } from '../lib/api';
import { useToast } from '../lib/toast';
import { Field, PageHead } from '../components/ui';

export default function CreateCommunity() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '', visibility: 'public' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 3) errs.name = 'Community name needs at least 3 characters';
    if (form.description.trim().length < 20) errs.description = 'Add a short description (20+ characters) so people know what to expect';
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast({ type: 'error', title: 'Check the highlighted fields' });
      return;
    }

    setBusy(true);
    setServerError(null);
    try {
      const created = await post('/api/communities', {
        name: form.name.trim(),
        description: form.description.trim(),
        isPrivate: form.visibility === 'private',
      });
      toast({ type: 'success', title: 'Community created 🎉', message: `Welcome to ${created.name} — you’re the first member!` });
      navigate(`/communities/${created.id}`, { replace: true });
    } catch (err) {
      if (err.details) setErrors((old) => ({ ...old, ...err.details }));
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 780 }}>
        <PageHead
          title="Start a community"
          sub="Bring people together around a shared interest — you’ll become the community manager."
        />

        <form onSubmit={submit} className="card card-pad stack fade-up" style={{ gap: 18 }}>
          {serverError && <div className="alert alert-error"><Users size={18} /><strong>{serverError}</strong></div>}

          <Field label="Community name" required error={errors.name} hint="Short, memorable, and search-friendly.">
            <input className={`input ${errors.name ? 'has-error' : ''}`} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Chennai Weekend Hikers" maxLength={80} />
          </Field>

          <Field label="Description" required error={errors.description} hint="What is this community about? Who should join?">
            <textarea className={`textarea ${errors.description ? 'has-error' : ''}`} rows={5} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Tell people what to expect — topics, activities, vibe…" maxLength={600} />
          </Field>

          <Field label="Visibility" required hint={form.visibility === 'private' ? 'Only members can see posts. Guests are asked to sign in.' : 'Anyone can browse and join instantly.'}>
            <div className="role-options">
              <button type="button" className={`role-option ${form.visibility === 'public' ? 'on' : ''}`} onClick={() => setForm((f) => ({ ...f, visibility: 'public' }))}>
                <span className="ro-name"><Globe size={16} /> Public</span>
                <span className="ro-desc">Open to everyone — great for growth.</span>
              </button>
              <button type="button" className={`role-option ${form.visibility === 'private' ? 'on' : ''}`} onClick={() => setForm((f) => ({ ...f, visibility: 'private' }))}>
                <span className="ro-name"><Lock size={16} /> Private</span>
                <span className="ro-desc">A cosy corner for trusted members.</span>
              </button>
            </div>
          </Field>

          <div className="row-between" style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
              <Users size={17} /> {busy ? 'Creating…' : 'Create community'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
