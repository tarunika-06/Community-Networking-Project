import { Link } from 'react-router-dom';
import {
  ArrowRight, Bell, CalendarDays, Compass, Heart, MapPin, ShieldCheck,
  Sparkles, Ticket, TrendingUp, Users, CheckCircle2,
} from 'lucide-react';
import EventCard from '../components/EventCard';
import CommunityCard from '../components/CommunityCard';
import { usePublicCommunities, usePublicEvents } from '../lib/hooks';
import { fmtKm, haversineKm, money } from '../lib/format';
import { GridSkeleton } from '../components/ui';

const FEATURES = [
  {
    icon: Compass, tint: 'var(--brand-50)', fg: 'var(--brand-700)',
    title: 'Discover nearby events',
    desc: 'Explore free and ticketed events around you with geo-location filtering — from meetups and workshops to festivals.',
  },
  {
    icon: Users, tint: 'var(--info-bg)', fg: 'var(--info)',
    title: 'Build communities',
    desc: 'Create public or private communities around shared interests and grow them with members who care.',
  },
  {
    icon: Ticket, tint: '#f0f9ff', fg: '#0284c7',
    title: 'Free & paid ticketing',
    desc: 'Organisers can publish free or paid events with capacity tracking, RSVPs and live fill-rate analytics.',
  },
  {
    icon: Heart, tint: 'var(--ok-bg)', fg: 'var(--ok)',
    title: 'A lively member feed',
    desc: 'Share articles, polls and discussions. Like posts, get discovered, and stay in the loop with your people.',
  },
  {
    icon: ShieldCheck, tint: 'var(--warn-bg)', fg: 'var(--warn)',
    title: 'Safe by design',
    desc: 'Role-based access, content moderation queues, and report flows keep every community welcoming.',
  },
  {
    icon: TrendingUp, tint: 'var(--brand-50)', fg: 'var(--brand-700)',
    title: 'Insights for organisers',
    desc: 'Track RSVPs, capacity and engagement with dashboards built for hosts, managers and admins.',
  },
];

const STEPS = [
  {
    icon: Sparkles, step: '01',
    title: 'Create your profile',
    desc: 'Sign up in under a minute and tell us what you love — your interests shape the communities and events we surface.',
  },
  {
    icon: Compass, step: '02',
    title: 'Discover & join',
    desc: 'Browse communities and events nearby. RSVP in one tap, join circles, and see what’s happening around you.',
  },
  {
    icon: Bell, step: '03',
    title: 'Connect & grow',
    desc: 'Post in the feed, meet people who share your passions, and organise events of your own when you’re ready.',
  },
];

export default function Landing() {
  const events = usePublicEvents();
  const communities = usePublicCommunities();

  const upcoming = (events.data || []).slice(0, 3);
  const featuredCommunities = (communities.data || []).slice(0, 3);

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="hero-grid-overlay" aria-hidden="true" />
        <div className="hero-inner">
          <div className="fade-up">
            <span className="hero-eyebrow">
              <span className="pulse-dot" /> Community Networking &amp; Events Discovery Platform
            </span>
            <h1>
              Find your people. <br />
              <span className="grad-text">Discover what’s happening near you.</span>
            </h1>
            <p className="hero-lead">
              Sangam brings communities and events together in one place — join circles that share your
              interests, RSVP to events around you, and turn online connections into real-world ones.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-lg" style={{ background: 'var(--grad-brand)', color: '#fff', boxShadow: 'var(--shadow-brand)' }}>
                Get started — it’s free <ArrowRight size={18} />
              </Link>
              <Link to="/discover" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.28)' }}>
                Explore events
              </Link>
            </div>
            <div className="hero-proof">
              <div>
                <div className="p-num">
                  {events.data ? <span className="tnum">{events.data.length}+</span> : '…'}
                </div>
                <div className="p-lbl">events lined up</div>
              </div>
              <div>
                <div className="p-num">
                  {communities.data ? <span className="tnum">{communities.data.length}+</span> : '…'}
                </div>
                <div className="p-lbl">active communities</div>
              </div>
              <div>
                <div className="p-num"><span className="tnum">6</span></div>
                <div className="p-lbl">member roles</div>
              </div>
            </div>
          </div>

          {/* Floating hero visual */}
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-glow" />
            <div className="float-card tl">
              <span className="avatar avatar-sm" style={{ ['--hue']: 210 }}>VS</span>
              <div style={{ fontSize: '0.8rem', lineHeight: 1.35 }}>
                <strong>Vikram joined</strong>
                <div style={{ color: 'var(--muted)' }}>Green Thumbs Club · 2m ago</div>
              </div>
            </div>

            <div className="float-card big">
              <div className="row-between">
                <span className="badge badge-success">This Saturday</span>
                <span className="price-tag free">{money(0)}</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', marginTop: 12 }}>Community Gardening Day 🌿</h3>
              <div className="stack" style={{ gap: 6, marginTop: 10 }}>
                <span className="ev-meta"><MapPin size={14} /> Semmozhi Poonga, Chennai</span>
                <span className="ev-meta"><CalendarDays size={14} /> Sat · 8:30 AM · In 12 days</span>
              </div>
              <div className="row-between mt-2">
                <span className="ev-meta"><Users size={14} /> 31 of 80 joined</span>
                <span className="btn btn-primary btn-sm" style={{ pointerEvents: 'none' }}>
                  RSVP free <Ticket size={14} />
                </span>
              </div>
            </div>

            <div className="float-card br">
              <div className="row" style={{ gap: 10 }}>
                <span className="avatar avatar-md" style={{ ['--hue']: 22 }}>MR</span>
                <div style={{ fontSize: '0.8rem', flex: 1, minWidth: 0 }}>
                  <strong>Event update</strong>
                  <div style={{ color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    “58 of 60 seats filled — waitlist open!”
                  </div>
                </div>
              </div>
              <div className="progress is-warn mt-1" style={{ height: 6 }}><span style={{ width: '97%' }} /></div>
            </div>

            <div className="float-card mini">
              <CheckCircle2 size={17} style={{ color: 'var(--ok)', flexShrink: 0 }} />
              <span style={{ fontSize: '0.78rem' }}>
                <strong>RSVP confirmed!</strong>
                <div style={{ color: 'var(--muted)' }}>See you at the Design Sprint 🎨</div>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="section">
        <div className="container">
          <div className="sec-head">
            <h2>Three steps to a stronger local network</h2>
            <p>Whether you’re here to meet people or bring them together, Sangam makes it effortless.</p>
          </div>
          <div className="steps stagger">
            {STEPS.map((s) => (
              <div className="step" key={s.step}>
                <span className="step-num">{s.step}</span>
                <div className="step-icon"><s.icon size={22} /></div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FEATURED COMMUNITIES ---------- */}
      <section className="section section-alt">
        <div className="container">
          <div className="row-between wrap mb-3">
            <div>
              <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>Communities to call home</h2>
              <p className="muted mt-1">Hand-picked circles that are open and growing right now.</p>
            </div>
            <Link to="/discover?tab=communities" className="btn btn-soft">
              Browse all communities <ArrowRight size={16} />
            </Link>
          </div>
          {communities.loading ? (
            <GridSkeleton count={3} lines={2} />
          ) : (
            <div className="grid grid-3 stagger">
              {featuredCommunities.map((c) => <CommunityCard key={c.id} community={c} />)}
            </div>
          )}
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="section">
        <div className="container">
          <div className="sec-head">
            <h2>Everything a community platform needs</h2>
            <p>Role-based access for members, organisers, managers, moderators and admins — all in one polished experience.</p>
          </div>
          <div className="features stagger">
            {FEATURES.map((f) => (
              <div className="feature" key={f.title}>
                <div className="feature-icon" style={{ background: f.tint, color: f.fg }}>
                  <f.icon size={21} />
                </div>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- UPCOMING EVENTS ---------- */}
      <section className="section section-alt">
        <div className="container">
          <div className="row-between wrap mb-3">
            <div>
              <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>Happening soon</h2>
              <p className="muted mt-1">Live RSVP counts and capacity — see what your city is up to.</p>
            </div>
            <Link to="/discover" className="btn btn-soft">
              Explore all events <ArrowRight size={16} />
            </Link>
          </div>
          {events.loading ? (
            <GridSkeleton count={3} lines={3} />
          ) : (
            <div className="grid grid-3 stagger">
              {upcoming.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          )}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="section">
        <div className="container">
          <div className="cta-band">
            <h2>Ready to meet your next community?</h2>
            <p>Join thousands of members discovering events and connecting with people who share their passions.</p>
            <div className="row wrap" style={{ justifyContent: 'center' }}>
              <Link to="/register" className="btn btn-lg">Create your account</Link>
              <Link to="/login" className="btn btn-lg btn-ghost2">I already have one</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
