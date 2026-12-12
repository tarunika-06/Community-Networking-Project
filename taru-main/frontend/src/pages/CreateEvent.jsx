import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, Loader2, MapPin, Navigation, Ticket } from 'lucide-react';
import { post } from '../lib/api';
import { useToast } from '../lib/toast';
import { Field, PageHead } from '../components/ui';
import { toLocalInputValue } from '../lib/format';

const TICKET_OPTIONS = [
  { value: 'FREE', label: 'Free event', desc: 'Open to everyone — best for community building.' },
  { value: 'PAID', label: 'Paid event', desc: 'Charge a fee with capacity-limited ticketing.' },
];

const MIN_DATETIME = toLocalInputValue(new Date(Date.now() + 60000));

export default function CreateEvent() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    eventDate: MIN_DATETIME,
    location: '',
    capacity: '',
    ticketType: 'FREE',
    price: '',
    lat: '',
    lng: '',
  });
  const [useGeo, setUseGeo] = useState(false);
  const [locating, setLocating] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const fillGeo = () => {
    if (!navigator.geolocation) {
      toast({ type: 'error', title: 'Geolocation not available' });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: String(pos.coords.latitude), lng: String(pos.coords.longitude) }));
        setUseGeo(true);
        setLocating(false);
        toast({ type: 'success', title: 'Location captured', message: 'Your event can now be discovered by people nearby.' });
      },
      () => {
        setLocating(false);
        toast({ type: 'error', title: 'Could not get your location', message: 'Check browser permissions, or enter coordinates manually.' });
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Give your event a clear title (min 3 characters)';
    const dt = new Date(form.eventDate);
    if (!form.eventDate || Number.isNaN(dt.getTime()) || dt <= new Date()) {
      e.eventDate = 'Event must start in the future';
    }
    if (form.capacity !== '' && (!/^\d+$/.test(form.capacity) || Number(form.capacity) < 1)) {
      e.capacity = 'Capacity must be a positive whole number';
    }
    if (form.ticketType === 'PAID') {
      const p = Number(form.price);
      if (form.price === '' || Number.isNaN(p) || p < 0) e.price = 'Enter a non-negative price';
    }
    if (useGeo) {
      const lat = Number(form.lat);
      const lng = Number(form.lng);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) e.lat = 'Latitude must be between -90 and 90';
      if (Number.isNaN(lng) || lng < -180 || lng > 180) e.lng = 'Longitude must be between -180 and 180';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) {
      toast({ type: 'error', title: 'Check the highlighted fields' });
      return;
    }
    setBusy(true);
    setServerError(null);
    const payload = {
      title: form.title.trim(),
      eventDate: form.eventDate,
      location: form.location.trim() || null,
      capacity: form.capacity === '' ? null : Number(form.capacity),
      ticketType: form.ticketType,
      price: form.ticketType === 'PAID' ? Number(form.price) : 0,
      lat: useGeo ? Number(form.lat) : null,
      lng: useGeo ? Number(form.lng) : null,
    };
    try {
      const created = await post('/api/events', payload);
      toast({ type: 'success', title: 'Event published! 🎉', message: `“${created.title}” is now open for RSVPs.` });
      navigate(`/events/${created.id}`, { replace: true });
    } catch (err) {
      if (err.details) setErrors((old) => ({ ...old, ...err.details }));
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 820 }}>
        <PageHead
          title="Create an event"
          sub="Publish a free or paid event in minutes. Add a location to appear in nearby discovery."
        />

        <form onSubmit={submit} className="card card-pad stack fade-up" style={{ gap: 18 }}>
          {serverError && (
            <div className="alert alert-error"><Ticket size={18} /><strong>{serverError}</strong></div>
          )}

          <Field label="Event title" required error={errors.title}>
            <input className={`input ${errors.title ? 'has-error' : ''}`} value={form.title} onChange={set('title')} placeholder="e.g. Sunday Sketch Walk in the Park" maxLength={120} />
          </Field>

          <div className="grid grid-2" style={{ gap: 16 }}>
            <Field label="Date & time" required error={errors.eventDate} hint="Local time — must be in the future.">
              <input className={`input ${errors.eventDate ? 'has-error' : ''}`} type="datetime-local" value={form.eventDate} onChange={set('eventDate')} min={MIN_DATETIME} />
            </Field>
            <Field label="Capacity" error={errors.capacity} hint="Leave empty for open-ended events.">
              <input className={`input ${errors.capacity ? 'has-error' : ''}`} type="number" min="1" inputMode="numeric" value={form.capacity} onChange={set('capacity')} placeholder="e.g. 100" />
            </Field>
          </div>

          <Field label="Venue / location" hint="Street address, park, venue — used for directions and search.">
            <div className="input-wrap">
              <span className="input-icon-left"><MapPin size={16} /></span>
              <input className="input" value={form.location} onChange={set('location')} placeholder="e.g. Semmozhi Poonga, Chennai" style={{ paddingLeft: 40 }} />
            </div>
          </Field>

          <div className="card" style={{ padding: '14px 16px', background: 'var(--surface-2)', borderColor: useGeo ? 'var(--brand-300)' : 'var(--line-2)' }}>
            <div className="row-between wrap">
              <div className="row" style={{ gap: 10 }}>
                <MapPin size={18} style={{ color: useGeo ? 'var(--brand-600)' : 'var(--faint)' }} />
                <div>
                  <strong style={{ fontSize: '0.93rem', display: 'block' }}>Nearby discovery</strong>
                  <span className="small faint">Tag coordinates so people can find this event “near me”.</span>
                </div>
              </div>
              {!useGeo && (
                <button type="button" className="btn btn-soft btn-sm" onClick={fillGeo} disabled={locating}>
                  {locating ? <Loader2 className="spinner" size={15} /> : <Navigation size={15} />}
                  {locating ? 'Locating…' : 'Use my location'}
                </button>
              )}
              {useGeo && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setUseGeo(false); setForm((f) => ({ ...f, lat: '', lng: '' })); }}>
                  Remove coordinates
                </button>
              )}
            </div>
            {useGeo && (
              <div className="grid grid-2 mt-2" style={{ gap: 12 }}>
                <Field label="Latitude" error={errors.lat}>
                  <input className={`input ${errors.lat ? 'has-error' : ''}`} type="number" step="any" value={form.lat} onChange={set('lat')} />
                </Field>
                <Field label="Longitude" error={errors.lng}>
                  <input className={`input ${errors.lng ? 'has-error' : ''}`} type="number" step="any" value={form.lng} onChange={set('lng')} />
                </Field>
              </div>
            )}
          </div>

          <Field label="Ticket type" required>
            <div className="role-options" style={{ gridTemplateColumns: '1fr 1fr' }}>
              {TICKET_OPTIONS.map((t) => (
                <button type="button" key={t.value} className={`role-option ${form.ticketType === t.value ? 'on' : ''}`} onClick={() => setForm((f) => ({ ...f, ticketType: t.value }))}>
                  <span className="ro-name">{t.label}</span>
                  <span className="ro-desc">{t.desc}</span>
                </button>
              ))}
            </div>
          </Field>

          {form.ticketType === 'PAID' && (
            <Field label="Ticket price (₹)" required error={errors.price}>
              <input className={`input ${errors.price ? 'has-error' : ''}`} type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={set('price')} placeholder="e.g. 299" />
            </Field>
          )}

          <div className="row-between" style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
              <CalendarPlus size={17} /> {busy ? 'Publishing…' : 'Publish event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
