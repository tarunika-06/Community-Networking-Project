import { useEffect, useReducer } from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { avatarHue, initials, roleLabel } from '../lib/format';
import { memberOf, resolveMembers } from '../lib/hooks';

/* ---------------- Avatar ---------------- */
export function Avatar({ name, id, size = 'md' }) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ ['--hue']: avatarHue(id ?? 0) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

/* ---------------- Badges ---------------- */
export function RoleBadge({ role }) {
  const tone = {
    ADMIN: 'badge-brand',
    COMMUNITY_MANAGER: 'badge-violet',
    MODERATOR: 'badge-fuchsia',
    EVENT_ORGANISER: 'badge-amber',
    MEMBER: 'badge-neutral',
    GUEST: 'badge-neutral',
  }[role] || 'badge-neutral';

  return <span className={`badge role-badge ${tone}`}>{roleLabel(role)}</span>;
}

export function EventStatusBadge({ status }) {
  const map = {
    PUBLISHED: <span className="badge badge-success"><span className="dot" />Published</span>,
    CANCELLED: <span className="badge badge-danger"><span className="dot" />Cancelled</span>,
    COMPLETED: <span className="badge badge-neutral"><span className="dot" />Completed</span>,
  };
  return map[status] || <span className="badge badge-neutral">{status}</span>;
}

export function TicketBadge({ type, price }) {
  if (type === 'PAID') {
    return (
      <span className="badge badge-sky">
        ₹{Number(price || 0).toLocaleString('en-IN', { maximumFractionDigits: Number(price || 0) % 1 ? 2 : 0 })}
      </span>
    );
  }
  return <span className="badge badge-success">Free</span>;
}

/* ---------------- Loading / empty ---------------- */
export function Spinner({ size = 22, label }) {
  return (
    <span className="row" style={{ gap: 10, color: 'var(--muted)', justifyContent: 'center' }}>
      <Loader2 className="spinner" size={size} style={{ color: 'var(--brand-500)' }} />
      {label && <span className="small">{label}</span>}
    </span>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="center-box">
      <Spinner size={30} />
      <p className="muted small">{label}</p>
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="alert alert-error mt-2">
      <AlertTriangle size={19} />
      <div style={{ flex: 1 }}>
        <strong>{error.message || 'Something went wrong'}</strong>
        {error.status === 0 && (
          <div className="small" style={{ marginTop: 4 }}>
            Make sure the backend is running, then retry.
          </div>
        )}
        {onRetry && (
          <button className="btn btn-sm btn-soft mt-1" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="center-box fade-up">
      <div className="empty-icon">{Icon && <Icon size={28} strokeWidth={1.6} />}</div>
      <div>
        <h3 style={{ fontSize: '1.06rem' }}>{title}</h3>
        {description && <p className="muted small" style={{ marginTop: 6, maxWidth: 380 }}>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardSkeleton({ lines = 3 }) {
  return (
    <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="skeleton" style={{ height: 16, width: '55%' }} />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 12, width: `${88 - i * 12}%` }} />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 6, lines = 3 }) {
  return (
    <div className="grid grid-auto">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} lines={lines} />
      ))}
    </div>
  );
}

/* ---------------- Stat card ---------------- */
export function Stat({ icon: Icon, iconTone = 'i-violet', num, label, trend, trendUp }) {
  return (
    <div className="stat-card fade-up">
      <div className={`stat-icon ${iconTone}`}>
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-num tnum">{num}</div>
        <div className="stat-label">{label}</div>
        {trend !== undefined && (
          <span className={`stat-trend ${trendUp ? 'up' : 'down'}`}>{trendUp ? '↑' : '↓'} {trend}</span>
        )}
      </div>
    </div>
  );
}

/* ---------------- Charts (dependency-free) ---------------- */
export function Progress({ value = 0, tone }) {
  const cls = tone || (value >= 90 ? 'is-danger' : value >= 70 ? 'is-warn' : 'is-ok');
  return (
    <span className={`progress ${cls}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </span>
  );
}

export function Donut({ pct, size = 150, label, sublabel }) {
  const p = Math.min(100, Math.max(0, pct || 0));
  const r = 60;
  const c = 2 * Math.PI * r;
  return (
    <div className="donut-wrap">
      <svg width={size} height={size} viewBox="0 0 150 150" role="img" aria-label={sublabel || label}>
        <circle cx="75" cy="75" r={r} fill="none" stroke="var(--bg-tint)" strokeWidth="17" />
        <circle
          cx="75" cy="75" r={r} fill="none"
          stroke="url(#donutGrad)" strokeWidth="17" strokeLinecap="round"
          strokeDasharray={`${(p / 100) * c} ${c}`}
          transform="rotate(-90 75 75)"
          style={{ transition: 'stroke-dasharray 0.7s cubic-bezier(0.22,1,0.36,1)' }}
        />
        <defs>
          <linearGradient id="donutGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#d946ef" />
          </linearGradient>
        </defs>
        <text x="75" y="72" textAnchor="middle" fontSize="30" fontWeight="800" fill="var(--ink)">
          {p}%
        </text>
        <text x="75" y="92" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--faint)">
          {label}
        </text>
      </svg>
    </div>
  );
}

export function BarChart({ data = [], height = 150, format = (n) => n }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="chart-row" style={{ height }}>
      {data.map((d) => (
        <div className="chart-col" key={d.label} title={`${d.label}: ${format(d.value)}`}>
          <span className="small tnum" style={{ fontWeight: 700, color: 'var(--muted)' }}>{format(d.value)}</span>
          <div
            className="chart-bar"
            style={{ height: `${Math.max(3, (d.value / max) * (height - 46))}px`, background: d.color }}
          />
          <span className="chart-lbl">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Member resolution ---------------- */

/**
 * Renders <children(member)> once the member record is available.
 * member is undefined while the (cached) lookup runs.
 */
export function MemberFace({ id, children }) {
  const [, force] = useReducer((x) => x + 1, 0);
  const member = memberOf(id);
  useEffect(() => {
    let cancelled = false;
    resolveMembers([id]).then(() => {
      if (!cancelled) force();
    });
    return () => {
      cancelled = true;
    };
  }, [id]);
  return children(member);
}

/* ---------------- Field ---------------- */
export function Field({ label, error, hint, required, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      {label && (
        <span className="field-label">
          {label}
          {required && <span className="req">*</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="field-error">
          <AlertTriangle size={13} /> {error}
        </span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </label>
  );
}

/* ---------------- Page header ---------------- */
export function PageHead({ title, sub, actions }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
  );
}
