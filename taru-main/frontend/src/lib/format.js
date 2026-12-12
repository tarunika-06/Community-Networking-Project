const DAY_MS = 86400000;

const parse = (iso) => (iso ? new Date(iso) : null);
const isV = (d) => d instanceof Date && !Number.isNaN(d.getTime());

export const fmtDate = (iso) => {
  const d = parse(iso);
  return isV(d) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
};

export const fmtDateTime = (iso) => {
  const d = parse(iso);
  return isV(d) ? d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';
};

export const fmtTime = (iso) => {
  const d = parse(iso);
  return isV(d) ? d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '—';
};

export const fmtDayShort = (iso) => {
  const d = parse(iso);
  return isV(d) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';
};

export const weekday = (iso) => {
  const d = parse(iso);
  return isV(d) ? d.toLocaleDateString('en-IN', { weekday: 'long' }) : '—';
};

export const dateBlock = (iso) => {
  const d = parse(iso);
  if (!isV(d)) return { day: '–', month: '–', year: '–' };
  return {
    day: d.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    year: String(d.getFullYear()),
  };
};

export const timeAgo = (iso) => {
  const d = parse(iso);
  if (!isV(d)) return '';
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return fmtDate(iso);
};

/** "Starts in 3d 4h" style summary used on event cards. */
export const startsIn = (iso) => {
  const d = parse(iso);
  if (!isV(d)) return { label: '', urgent: false };
  const diff = d.getTime() - Date.now();
  if (diff <= 0) return { label: 'Started', urgent: true };
  const days = Math.floor(diff / DAY_MS);
  const hrs = Math.floor((diff % DAY_MS) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (days > 0) return { label: `In ${days}d ${hrs}h`, urgent: days <= 1 };
  if (hrs > 0) return { label: `In ${hrs}h ${mins}m`, urgent: true };
  return { label: `In ${mins}m`, urgent: true };
};

export const fmtNum = (n) => {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('en-IN').format(n);
};

const CURRENCY = '₹';

export const money = (n) => {
  if (n === null || n === undefined) return 'Free';
  const num = Number(n);
  if (!Number.isFinite(num)) return 'Free';
  if (num === 0) return 'Free';
  return `${CURRENCY}${num.toLocaleString('en-IN', { maximumFractionDigits: num % 1 ? 2 : 0 })}`;
};

export const plural = (n, word) => `${fmtNum(n)} ${word}${n === 1 ? '' : 's'}`;

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';

const AVATAR_HUES = [248, 210, 175, 280, 200, 330, 22, 150];
export const avatarHue = (id) => AVATAR_HUES[Number(id) % AVATAR_HUES.length];

export const ROLE_LABELS = {
  GUEST: 'Guest',
  MEMBER: 'Member',
  MODERATOR: 'Moderator',
  EVENT_ORGANISER: 'Event Organiser',
  COMMUNITY_MANAGER: 'Community Manager',
  ADMIN: 'Admin',
};

export const roleLabel = (role) => ROLE_LABELS[role] || role || '—';

export const COMMUNITY_EMOJI = ['🎨', '🚀', '🤖', '🌱', '📚', '🍜', '🎵', '📷', '♟️', '🏏', '💻', '🧶', '🏃', '🎬'];
export const communityEmoji = (id) => COMMUNITY_EMOJI[Number(id || 0) % COMMUNITY_EMOJI.length];

/** Straight-line distance between two lat/lng points in km (haversine). */
export const haversineKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const fmtKm = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`);

export const fillRate = (rsvp, capacity) =>
  capacity && capacity > 0 ? Math.min(100, Math.round((rsvp / capacity) * 100)) : null;

/** Local datetime string for <input type="datetime-local">. */
export const toLocalInputValue = (date) => {
  const d = date instanceof Date ? date : new Date();
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fromLocalInputValue = (value) => value; // input already gives "YYYY-MM-DDTHH:mm"
