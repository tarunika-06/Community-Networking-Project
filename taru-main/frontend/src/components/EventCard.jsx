import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { dateBlock, fillRate, fmtKm, haversineKm, money, startsIn } from '../lib/format';
import { Progress } from './ui';

export default function EventCard({ event, userCoords }) {
  const { id, title, eventDate, location, ticketType, price, rsvpCount, capacity, lat, lng, status } = event;
  const db = dateBlock(eventDate);
  const soon = startsIn(eventDate);
  const fill = fillRate(rsvpCount, capacity);
  const past = status === 'COMPLETED' || status === 'CANCELLED';

  let dist = null;
  if (userCoords && lat != null && lng != null) {
    dist = haversineKm(userCoords.lat, userCoords.lng, lat, lng);
  }

  return (
    <Link to={`/events/${id}`} className="ev-card" style={past ? { opacity: 0.72 } : undefined}>
      <div className="ev-card-body">
        <div className="row" style={{ alignItems: 'flex-start', gap: 13 }}>
          <div className={`date-block ${past ? 'past' : ''}`}>
            <span className="db-day">{db.day}</span>
            <span className="db-month">{db.month}</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="row wrap" style={{ gap: 6, marginBottom: 4 }}>
              {ticketType === 'PAID' ? (
                <span className="badge badge-sky">{money(price)}</span>
              ) : (
                <span className="badge badge-success">Free</span>
              )}
              {status === 'CANCELLED' && <span className="badge badge-danger">Cancelled</span>}
              {status === 'COMPLETED' && <span className="badge badge-neutral">Completed</span>}
              {!past && (
                <span className={`badge ${soon.urgent ? 'badge-warn' : 'badge-neutral'}`}>
                  <Calendar size={11} /> {soon.label}
                </span>
              )}
            </div>
            <h3>{title}</h3>
          </div>
        </div>

        <div className="stack" style={{ gap: 6 }}>
          {location && (
            <span className="ev-meta">
              <MapPin size={14} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{location}</span>
              {dist !== null && <em className="faint nowrap">· {fmtKm(dist)} away</em>}
            </span>
          )}
          <span className="ev-meta">
            <Clock size={14} />
            {db.year === String(new Date().getFullYear()) ? '' : `${db.year} · `}
            {new Date(eventDate).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}
          </span>
        </div>

        <div className="ev-foot">
          <span className="ev-meta" title={`${rsvpCount} attending`}>
            <Users size={14} /> {rsvpCount}
            {capacity ? <span className="faint">/ {capacity}</span> : null}
          </span>
          {fill !== null && (
            <span className="cap-row" style={{ width: '46%' }}>
              <Progress value={fill} />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
