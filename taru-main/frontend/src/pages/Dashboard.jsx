import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarDays, CalendarPlus, Compass, Heart, Megaphone, PenLine,
  Plus, Settings, ShieldCheck, Sparkles, Ticket, TrendingUp, Users,
} from 'lucide-react';
import { get } from '../lib/api';
import { useAuth } from '../lib/auth';
import { avatarHue, fmtDayShort, plural, roleLabel, startsIn } from '../lib/format';
import { Avatar, BarChart, EmptyState, ErrorBox, PageLoader, Progress, Stat } from '../components/ui';
import EventCard from '../components/EventCard';

export default function Dashboard() {
  const { user, canModerate, isAdmin } = useAuth();
  const [events, setEvents] = useState(null);
  const [communities, setCommunities] = useState(null);
  const [feed, setFeed] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([get('/api/events'), get('/api/communities'), get('/api/feed')])
      .then(([ev, com, posts]) => {
        if (cancelled) return;
        setEvents(ev || []);
        setCommunities(com || []);
        setFeed(posts || []);
      })
      .catch((e) => { if (!cancelled) setError(e); });
    return () => { cancelled = true; };
  }, []);

  if (error) {
    return (
      <div className="page">
        <div className="container"><ErrorBox error={error} /></div>
      </div>
    );
  }
  if (!events || !communities) {
    return (
      <div className="page">
        <div className="container"><PageLoader label="Loading your dashboard…" /></div>
      </div>
    );
  }

  const me = user.id;
  const now = Date.now();

  const myEvents = events.filter((e) => e.organiserId === me);
  const upcomingMine = myEvents
    .filter((e) => e.status === 'PUBLISHED' && new Date(e.eventDate) > now)
    .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate));
  const myCommunities = communities.filter((c) => c.managerId === me);
  const myPosts = feed.filter((p) => p.authorId === me);
  const myLikes = myPosts.reduce((s, p) => s + (p.likeCount || 0), 0);
  const totalRsvps = myEvents.reduce((s, e) => s + (e.rsvpCount || 0), 0);
  const totalMembersManaged = myCommunities.reduce((s, c) => s + (c.memberCount || 0), 0);

  const chartData = upcomingMine.slice(0, 6).map((e) => {
    const cap = e.capacity;
    const value = cap ? Math.round(((e.rsvpCount || 0) / cap) * 100) : (e.rsvpCount || 0) > 0 ? 25 : 0;
    return { label: e.title.split(' ').slice(0, 2).join(' '), value: Math.min(100, value), raw: `${e.rsvpCount}/${cap ?? '∞'}` };
  });

  const firstName = user.name.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page">
      <div className="container">
        {/* Welcome band */}
        <div className="welcome-band fade-up">
          <div className="row" style={{ gap: 16, alignItems: 'center' }}>
            <Avatar name={user.name} id={user.id} size="xl" />
            <div>
              <h1>{greeting}, {firstName} 👋</h1>
              <p className="w-sub">
                {roleLabel(user.role)} since{' '}
                {user.createdDate ? new Date(user.createdDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'the beginning'}
                {' · '}
                <Link to="/profile" className="link-inline">view profile</Link>
              </p>
            </div>
          </div>
          <Link to="/discover" className="btn btn-outline">
            <Compass size={16} /> Explore events
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-dash mt-3 stagger">
          <Stat icon={CalendarDays} num={upcomingMine.length} label="Upcoming events you organise" />
          <Stat icon={Ticket} num={totalRsvps} label="Total RSVPs on your events" iconTone="i-blue" />
          <Stat icon={Users} num={myCommunities.length} label="Communities you manage" iconTone="i-green" />
          <Stat icon={Heart} num={myLikes} label="Likes on your posts" iconTone="i-rose" />
          <Stat icon={Users} num={totalMembersManaged} label="Members in your communities" iconTone="i-amber" />
        </div>

        {/* Quick actions */}
        <h2 className="mt-4 mb-2" style={{ fontSize: '1.3rem' }}>Quick actions</h2>
        <div className="quick-grid stagger">
          <Link to="/events/new" className="quick">
            <span className="stat-icon i-violet"><CalendarPlus size={21} /></span>
            <div><h4>Create an event</h4><p>Free or paid, with location & capacity</p></div>
            <ArrowRight size={17} style={{ marginLeft: 'auto', color: 'var(--faint)' }} />
          </Link>
          <Link to="/communities/new" className="quick">
            <span className="stat-icon i-green"><Users size={21} /></span>
            <div><h4>Start a community</h4><p>Public or private, around any topic</p></div>
            <ArrowRight size={17} style={{ marginLeft: 'auto', color: 'var(--faint)' }} />
          </Link>
          <Link to="/feed" className="quick">
            <span className="stat-icon i-blue"><PenLine size={21} /></span>
            <div><h4>Write a post</h4><p>Share news, questions or ideas</p></div>
            <ArrowRight size={17} style={{ marginLeft: 'auto', color: 'var(--faint)' }} />
          </Link>
        </div>

        <div className="split mt-4" style={{ gridTemplateColumns: 'minmax(0,1.7fr) minmax(0,1fr)' }}>
          {/* Main column */}
          <div className="stack">
            {upcomingMine.length > 0 ? (
              <div className="card card-pad">
                <div className="panel-head">
                  <h2>Your upcoming events</h2>
                  <Link to="/discover" className="link-inline small">all events →</Link>
                </div>
                <div className="stack">
                  {upcomingMine.slice(0, 4).map((e) => (
                    <EventRow key={e.id} event={e} />
                  ))}
                </div>
                {upcomingMine.length > 3 && (
                  <Link to="/discover" className="link-inline small mt-2">See {upcomingMine.length - 3} more…</Link>
                )}
              </div>
            ) : (
              <div className="card">
                <EmptyState
                  icon={Megaphone}
                  title="You haven’t organised anything yet"
                  description="Host your first event — meetups, workshops and community days all start with one RSVP."
                  action={<Link to="/events/new" className="btn btn-primary btn-sm"><Plus size={15} /> Create an event</Link>}
                />
              </div>
            )}

            {myCommunities.length > 0 && (
              <div className="card card-pad">
                <div className="panel-head">
                  <h2>Communities you manage</h2>
                  <Link to="/discover?tab=communities" className="link-inline small">browse →</Link>
                </div>
                <div className="stack">
                  {myCommunities.map((c) => (
                    <Link key={c.id} to={`/communities/${c.id}`} className="row" style={{ padding: 6, borderRadius: 12 }}>
                      <Avatar name={c.name} id={c.id} size="md" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ fontSize: '0.96rem', display: 'block' }}>{c.name}</strong>
                        <span className="small faint">{plural(c.memberCount ?? 0, 'member')}{c.private ? ' · private' : ''}</span>
                      </div>
                      <ArrowRight size={16} className="faint" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {myPosts.length > 0 && (
              <div className="card card-pad">
                <div className="panel-head">
                  <h2>Your recent posts</h2>
                  <Link to="/feed" className="link-inline small">feed →</Link>
                </div>
                <div className="stack">
                  {myPosts.slice(0, 3).map((p) => (
                    <div key={p.id} className="post-card" style={{ border: 'none', boxShadow: 'none', padding: 0, borderBottom: '1px solid var(--line)', borderRadius: 0 }}>
                      <p className="post-content" style={{ fontSize: '0.92rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {p.content}
                      </p>
                      <div className="ev-meta mt-1"><Heart size={13} /> {p.likeCount} likes · {fmtDayShort(p.createdAt)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Side rail */}
          <div className="stack" style={{ position: 'sticky', top: 86 }}>
            {upcomingMine.length > 0 && (
              <div className="card card-pad">
                <div className="panel-head" style={{ marginBottom: 10 }}>
                  <h2 style={{ fontSize: '1.05rem' }}>Fill rate</h2>
                  <span className="badge badge-brand"><TrendingUp size={12} /> live</span>
                </div>
                {chartData.length ? (
                  <BarChart data={chartData} height={140} format={(v) => `${v}%`} />
                ) : null}
                <p className="small faint mt-1">Capacity fill on your next events</p>
              </div>
            )}

            <div className="card card-pad" style={{ background: 'var(--grad-soft)', borderColor: 'var(--brand-100)' }}>
              <span className="section-label" style={{ marginBottom: 10 }}><Sparkles size={14} /> Tip</span>
              <p className="small muted">
                Events with a cover-style post in the feed get up to <strong>2× more RSVPs</strong>. Share yours
                after publishing.
              </p>
              <Link to="/feed" className="btn btn-primary btn-sm mt-1"><PenLine size={14} /> Share a post</Link>
            </div>

            {(canModerate || isAdmin) && (
              <div className="card card-pad">
                <span className="section-label" style={{ marginBottom: 10 }}>Moderation</span>
                {canModerate && (
                  <Link to="/moderation" className="row btn btn-outline btn-sm" style={{ textDecoration: 'none', marginBottom: 8 }}>
                    <ShieldCheck size={15} /> Review flagged posts
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="row btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                    <Settings size={15} /> Open admin panel
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EventRow({ event }) {
  const fill = event.capacity ? Math.min(100, Math.round(((event.rsvpCount || 0) / event.capacity) * 100)) : null;
  const soon = startsIn(event.eventDate);
  return (
    <Link to={`/events/${event.id}`} className="row" style={{ padding: '10px 8px', borderRadius: 14, color: 'inherit' }}>
      <span className="avatar avatar-md" style={{ ['--hue']: avatarHue(event.id) }}>{event.title[0]}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="row-between" style={{ gap: 8 }}>
          <strong style={{ fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.title}</strong>
          <span className="badge badge-neutral nowrap">{fmtDayShort(event.eventDate)}</span>
        </div>
        <div className="row" style={{ gap: 10, marginTop: 6 }}>
          {fill !== null && <Progress value={fill} />}
          <span className="small faint tnum nowrap">{event.rsvpCount}/{event.capacity}</span>
        </div>
      </div>
    </Link>
  );
}
