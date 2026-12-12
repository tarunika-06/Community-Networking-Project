import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Ban, CalendarDays, CheckCircle2, Clock, ExternalLink, MapPin, ShieldCheck,
  Ticket, Users,
} from 'lucide-react';
import { del, get, put } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { ErrorBox, MemberFace, PageLoader, RoleBadge } from '../components/ui';
import { Avatar, Donut, Progress } from '../components/ui';
import { fillRate, fmtDateTime, money, plural, weekday } from '../lib/format';

const COVERS = [
  'linear-gradient(135deg,#312e81 0%,#4f46e5 45%,#7c3aed 100%)',
  'linear-gradient(135deg,#1e1b4b 0%,#4338ca 45%,#c026d3 100%)',
  'linear-gradient(135deg,#082f49 0%,#0369a1 50%,#0ea5e9 100%)',
  'linear-gradient(135deg,#4c0519 0%,#be123c 50%,#fb7185 100%)',
  'linear-gradient(135deg,#052e16 0%,#15803d 55%,#4ade80 100%)',
];

export default function EventDetail() {
  const { id } = useParams();
  const { user, isAuthed, isAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [going, setGoing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    get(`/api/events/${id}`)
      .then((e) => {
        if (!cancelled) {
          setEvent(e);
          setGoing(localStorage.getItem(`sangam.going.${user?.id ?? 'anon'}.${e.id}`) === '1');
        }
      })
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, user?.id]);

  const isOrganiser = user && event && user.id === event.organiserId;
  const canManage = isOrganiser || isAdmin;

  const cover = COVERS[Number(id || 0) % COVERS.length];
  const fill = event ? fillRate(event.rsvpCount, event.capacity) : null;
  const full = event?.capacity != null && event?.rsvpCount >= event.capacity;
  const cancelled = event?.status === 'CANCELLED';
  const done = event?.status === 'COMPLETED';

  const mapUrl = useMemo(() => {
    const loc = event?.location || '';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc || (event?.lat != null && event?.lng != null ? `${event.lat},${event.lng}` : ''))}`;
  }, [event]);

  const doRsvp = useCallback(async () => {
    if (!isAuthed) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }
    if (going || busy || cancelled) return;
    setBusy(true);
    try {
      const updated = await put(`/api/events/${id}/rsvp`);
      setEvent(updated);
      localStorage.setItem(`sangam.going.${user.id}.${updated.id}`, '1');
      setGoing(true);
      toast({ type: 'success', title: 'You’re on the list! 🎉', message: `See you at “${updated.title}”.` });
    } catch (e) {
      toast({ type: 'error', title: 'Could not RSVP', message: e.message });
    } finally {
      setBusy(false);
    }
  }, [id, isAuthed, busy, cancelled, going, navigate, toast, user?.id]);

  const cancelEvent = async () => {
    if (!window.confirm('Cancel this event? All RSVPs will be voided.')) return;
    setBusy(true);
    try {
      await del(`/api/events/${id}`);
      setEvent((e) => ({ ...e, status: 'CANCELLED' }));
      toast({ type: 'success', title: 'Event cancelled' });
    } catch (e) {
      toast({ type: 'error', title: 'Could not cancel event', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="page"><PageLoader label="Loading event…" /></div>;
  if (error) {
    return (
      <div className="page">
        <div className="container">
          <ErrorBox error={error} onRetry={() => navigate(0)} />
          <div className="mt-3"><Link to="/discover" className="btn btn-outline"><ArrowLeft size={16} /> Back to discover</Link></div>
        </div>
      </div>
    );
  }
  if (!event) return null;

  const spotsLeft = event.capacity != null ? Math.max(0, event.capacity - event.rsvpCount) : null;

  return (
    <div className="page">
      <div className="container">
        <Link to="/discover" className="back-link"><ArrowLeft size={16} /> Discover</Link>

        <div className="detail-hero fade-up" style={{ background: cover }}>
          <div className="emblem" aria-hidden="true">🎟️</div>
          <div className="row wrap" style={{ gap: 8 }}>
            {event.ticketType === 'PAID' ? <span className="badge"><Ticket size={12} /> {money(event.price)}</span> : <span className="badge">Free event</span>}
            {cancelled && <span className="badge" style={{ background: 'rgba(239,68,68,0.85)', border: 'none' }}>Cancelled</span>}
            {done && <span className="badge" style={{ background: 'rgba(148,163,184,0.7)' }}>Completed</span>}
            {!cancelled && !done && fill !== null && (
              <span className="badge">{fill}% full</span>
            )}
          </div>
          <h1>{event.title}</h1>
          <div className="row wrap" style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.94rem', gap: 16 }}>
            <span className="row" style={{ gap: 6 }}><CalendarDays size={16} /> {fmtDateTime(event.eventDate)}</span>
            {event.location && (
              <span className="row" style={{ gap: 6 }}><MapPin size={16} /> {event.location}</span>
            )}
          </div>
        </div>

        <div className="split">
          {/* -------- left: description & details -------- */}
          <div className="stack">
            <div className="card card-pad">
              <span className="section-label">About this event</span>
              <p style={{ color: 'var(--ink-2)', lineHeight: 1.7 }}>
                {cancelled
                  ? 'This event has been cancelled by its organiser. Apologies for any inconvenience.'
                  : `Join us for “${event.title}” — grab your spot while seats last, and bring your curiosity.${
                      event.ticketType === 'PAID'
                        ? ` Entry is ${money(event.price)}${event.capacity ? `, and capacity is limited to ${event.capacity} people.` : '.'}`
                        : ' Entry is free — RSVP so the organiser can plan for you.'
                    }`}
              </p>
            </div>

            <div className="card card-pad">
              <span className="section-label">Event details</span>

              <div className="kv">
                <span className="kv-icon"><CalendarDays size={18} /></span>
                <div>
                  <div className="kv-label">Date & time</div>
                  <div className="kv-value">{weekday(event.eventDate)} · {fmtDateTime(event.eventDate)}</div>
                </div>
              </div>

              <div className="kv">
                <span className="kv-icon"><MapPin size={18} /></span>
                <div style={{ minWidth: 0 }}>
                  <div className="kv-label">Location</div>
                  <div className="kv-value">{event.location || 'To be announced'}</div>
                  {event.location && (
                    <a href={mapUrl} target="_blank" rel="noreferrer" className="link-inline small">
                      Open in Google Maps <ExternalLink size={12} style={{ display: 'inline', verticalAlign: '-1px' }} />
                    </a>
                  )}
                </div>
              </div>

              <div className="kv">
                <span className="kv-icon"><Ticket size={18} /></span>
                <div>
                  <div className="kv-label">Ticket</div>
                  <div className="kv-value">
                    {event.ticketType === 'PAID' ? `${money(event.price)} per person` : 'Free entry'}
                  </div>
                </div>
              </div>

              <div className="kv">
                <span className="kv-icon"><Users size={18} /></span>
                <div style={{ flex: 1 }}>
                  <div className="kv-label">Capacity & attendance</div>
                  <div className="row" style={{ gap: 12 }}>
                    <div className="kv-value tnum">{plural(event.rsvpCount ?? 0, 'attending')}{event.capacity ? ` of ${event.capacity}` : ''}</div>
                    {spotsLeft !== null && !cancelled && (
                      <span className={`badge ${spotsLeft <= 5 ? 'badge-danger' : spotsLeft <= 20 ? 'badge-warn' : 'badge-success'}`}>
                        {spotsLeft === 0 ? 'Sold out' : `${spotsLeft} spots left`}
                      </span>
                    )}
                  </div>
                  {fill !== null && <Progress value={fill} />}
                </div>
              </div>

              <div className="kv">
                <span className="kv-icon"><ShieldCheck size={18} /></span>
                <div>
                  <div className="kv-label">Status</div>
                  <div className="kv-value">
                    {cancelled ? 'Cancelled' : done ? 'Completed' : 'Published & open for RSVPs'}
                  </div>
                </div>
              </div>
            </div>

            <MemberFace id={event.organiserId}>
              {(m) => m && (
                <div className="card card-pad">
                  <span className="section-label">Organised by</span>
                  <div className="row" style={{ color: 'inherit' }}>
                    <Avatar name={m.name} id={m.id} size="lg" />
                    <div>
                      <strong style={{ fontSize: '1rem' }}>{m.name}</strong>
                      <div className="mt-1"><RoleBadge role={m.role} /></div>
                    </div>
                  </div>
                </div>
              )}
            </MemberFace>
          </div>

          {/* -------- right: RSVP card -------- */}
          <div style={{ position: 'sticky', top: 86 }}>
            <div className="card card-pad stack" style={{ gap: 16 }}>
              {full && !going && !cancelled && (
                <div className="alert alert-warn" style={{ fontSize: '0.86rem' }}>
                  <Clock size={17} /> This event has reached capacity — check back for cancellations.
                </div>
              )}

              <div className="row-between">
                <span className="card-sub">Availability</span>
                {fill !== null && <strong className="tnum">{fill}%</strong>}
              </div>
              {fill !== null && (
                <>
                  <Progress value={fill} />
                  <div className="row-between small muted">
                    <span>{plural(event.rsvpCount ?? 0, 'confirmed')}</span>
                    {event.capacity ? <span>cap. {event.capacity}</span> : <span>open-ended</span>}
                  </div>
                </>
              )}

              {cancelled ? (
                <div className="alert alert-error"><Ban size={17} /> This event was cancelled.</div>
              ) : going ? (
                <div className="alert alert-success">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>You’re going!</strong>
                    <div className="small">Share it with your community or bring a friend.</div>
                  </div>
                </div>
              ) : (
                <button className="btn btn-primary btn-lg btn-block" onClick={doRsvp} disabled={busy || full}>
                  {!isAuthed ? 'Sign in to RSVP' : busy ? 'Reserving…' : full ? 'Event full' : event.ticketType === 'PAID' ? `RSVP · ${money(event.price)}` : 'RSVP — it’s free'}
                </button>
              )}

              {!isAuthed && !cancelled && (
                <p className="small faint text-center">
                  Guests can view events. <Link to="/register" className="link-inline">Create a free account</Link> to RSVP.
                </p>
              )}

              {canManage && !cancelled && (
                <>
                  <hr className="divider" style={{ margin: 0 }} />
                  <div className="stack" style={{ gap: 8 }}>
                    <button className="btn btn-danger btn-block btn-sm" onClick={cancelEvent} disabled={busy}>
                      <Ban size={15} /> Cancel this event
                    </button>
                    {isOrganiser && (
                      <p className="small faint text-center">Only you (or an admin) can cancel this event.</p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Analytics for organisers / admins */}
            {(isOrganiser || isAdmin) && !cancelled && <OrganiserInsights event={event} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrganiserInsights({ event }) {
  const [analytics, setAnalytics] = useState(null);
  const [failed, setFailed] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    get(`/api/events/${event.id}/analytics`)
      .then(setAnalytics)
      .catch(() => setFailed(true));
  }, [event.id, key]);

  if (failed) return null;

  return (
    <div className="card card-pad mt-2">
      <span className="section-label">Organiser insights</span>
      {!analytics ? (
        <div style={{ display: 'flex', justifyContent: 'center' }}><span className="spinner" style={{ color: 'var(--faint)' }}>●</span></div>
      ) : (
        <>
          <div className="row" style={{ alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <Donut pct={analytics.fillRate != null ? Math.round(analytics.fillRate * 100) : 0} label="filled" sublabel={`Fill rate for ${event.title}`} />
            <div className="donut-legend">
              <span className="lg-item"><span className="lg-dot" style={{ background: 'var(--brand-500)' }} /> {analytics.rsvpCount} confirmed RSVPs</span>
              <span className="lg-item"><span className="lg-dot" style={{ background: 'var(--line-2)' }} /> {Math.max(0, (analytics.capacity || 0) - analytics.rsvpCount)} seats open</span>
              <span className="lg-item"><span className="lg-dot" style={{ background: 'var(--ok)' }} /> status: {String(analytics.status).toLowerCase()}</span>
            </div>
          </div>
          <p className="small muted mt-2">
            {analytics.fillRate != null
              ? `Fill rate is ${Math.round(analytics.fillRate * 100)}% — ${analytics.fillRate >= 1 ? 'sold out! 🎉' : analytics.fillRate >= 0.7 ? 'nearly there, consider a reminder post in the feed.' : 'promote this event with a community post to boost RSVPs.'}`
              : 'Set a capacity to track fill rate.'}
          </p>
          <button className="btn btn-sm btn-soft" onClick={() => setKey((k) => k + 1)}>Refresh stats</button>
        </>
      )}
    </div>
  );
}
