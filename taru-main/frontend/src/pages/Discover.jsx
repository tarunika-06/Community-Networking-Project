import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays, Compass, Loader2, MapPin, Navigation, Search, Ticket, Users, X,
} from 'lucide-react';
import { get } from '../lib/api';
import EventCard from '../components/EventCard';
import CommunityCard from '../components/CommunityCard';
import { EmptyState, ErrorBox, GridSkeleton, PageHead } from '../components/ui';
import { useToast } from '../lib/toast';
import { haversineKm } from '../lib/format';

const RADII = [10, 25, 50];

export default function Discover() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'communities' ? 'communities' : 'events';
  const setTab = (t) => setParams(t === 'communities' ? { tab: 'communities' } : {});

  return (
    <div className="page">
      <div className="container">
        <PageHead
          title="Discover"
          sub="Find events happening near you and communities worth joining. Guests can browse — sign in to RSVP and join."
          actions={
            <div className="segmented" role="tablist" aria-label="Browse type">
              <button role="tab" aria-selected={tab === 'events'} className={tab === 'events' ? 'active' : ''} onClick={() => setTab('events')}>
                <CalendarDays size={15} /> Events
              </button>
              <button role="tab" aria-selected={tab === 'communities'} className={tab === 'communities' ? 'active' : ''} onClick={() => setTab('communities')}>
                <Users size={15} /> Communities
              </button>
            </div>
          }
        />
        {tab === 'events' ? <EventsBrowser /> : <CommunitiesBrowser />}
      </div>
    </div>
  );
}

/* ========================= Events ========================= */

function EventsBrowser() {
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [ticket, setTicket] = useState('ALL'); // ALL | FREE | PAID
  const [when, setWhen] = useState('ALL');     // ALL | WEEK | MONTH
  const [coords, setCoords] = useState(null);  // {lat,lng}
  const [locating, setLocating] = useState(false);
  const [radius, setRadius] = useState(25);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadKey, setLoadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const q = coords ? { lat: coords.lat, lng: coords.lng, radiusKm: radius } : undefined;
    get('/api/events/discover', { query: q })
      .then((list) => { if (!cancelled) setData(list || []); })
      .catch((e) => { if (!cancelled) setError(e); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [loadKey, coords, radius]);

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast({ type: 'error', title: 'Geolocation not available', message: 'Your browser does not support location lookup.' });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast({ type: 'info', title: 'Showing events near you', message: `Searching within ${radius} km of your location.` });
      },
      () => {
        setLocating(false);
        toast({ type: 'error', title: 'Location unavailable', message: 'We couldn’t access your location. Check browser permissions.' });
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }, [radius, toast]);

  const clearLocation = () => setCoords(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data || [])
      .filter((e) => {
        if (q && !`${e.title} ${e.location || ''}`.toLowerCase().includes(q)) return false;
        if (ticket !== 'ALL' && e.ticketType !== ticket) return false;
        if (when !== 'ALL') {
          const days = (new Date(e.eventDate) - Date.now()) / 86400000;
          if (when === 'WEEK' && days > 7) return false;
          if (when === 'MONTH' && days > 31) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (coords && a.lat != null && b.lat != null) {
          return haversineKm(coords.lat, coords.lng, a.lat, a.lng) - haversineKm(coords.lat, coords.lng, b.lat, b.lng);
        }
        return new Date(a.eventDate) - new Date(b.eventDate);
      });
  }, [data, query, ticket, when, coords]);

  return (
    <div>
      <div className="filter-bar">
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by title or location…"
            aria-label="Search events"
          />
          {query && (
            <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>
          )}
        </div>

        <select className="select" style={{ width: 'auto' }} value={ticket} onChange={(e) => setTicket(e.target.value)} aria-label="Ticket type filter">
          <option value="ALL">All tickets</option>
          <option value="FREE">Free</option>
          <option value="PAID">Paid</option>
        </select>

        <select className="select" style={{ width: 'auto' }} value={when} onChange={(e) => setWhen(e.target.value)} aria-label="Date range filter">
          <option value="ALL">Any date</option>
          <option value="WEEK">Next 7 days</option>
          <option value="MONTH">Next 30 days</option>
        </select>

        {coords ? (
          <button className="chip active" onClick={clearLocation} title="Clear location filter">
            <MapPin size={14} /> Location on · {radius} km <X size={13} />
          </button>
        ) : (
          <button className="chip" onClick={useMyLocation} disabled={locating} title="Show events within a radius of my location">
            {locating ? <Loader2 className="spinner" size={14} /> : <Navigation size={14} />}
            Near me
          </button>
        )}

        {coords && (
          <div className="segmented" role="group" aria-label="Radius">
            {RADII.map((r) => (
              <button key={r} className={radius === r ? 'active' : ''} onClick={() => setRadius(r)}>{r} km</button>
            ))}
          </div>
        )}
      </div>

      {error && <ErrorBox error={error} onRetry={() => setLoadKey((k) => k + 1)} />}

      {loading ? (
        <GridSkeleton count={6} lines={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No events match those filters"
          description={coords
            ? `Nothing within ${radius} km of your location. Try a wider radius or browse all events.`
            : 'Try a different search, or check back soon — organisers are adding new events all the time.'}
          action={coords && (
            <button className="btn btn-soft btn-sm" onClick={clearLocation}>Show all upcoming events</button>
          )}
        />
      ) : (
        <>
          <p className="small faint mb-2">
            {filtered.length} event{filtered.length === 1 ? '' : 's'}
            {coords ? ' sorted by distance' : ' · soonest first'}
          </p>
          <div className="grid grid-auto stagger">
            {filtered.map((e) => <EventCard key={e.id} event={e} userCoords={coords} />)}
          </div>
        </>
      )}
    </div>
  );
}

/* ========================= Communities ========================= */

function CommunitiesBrowser() {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('POPULAR');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadKey, setLoadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    get('/api/communities/discover')
      .then((list) => { if (!cancelled) setData(list || []); })
      .catch((e) => { if (!cancelled) setError(e); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [loadKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data || [])
      .filter((c) => !q || `${c.name} ${c.description || ''}`.toLowerCase().includes(q))
      .sort((a, b) => (sort === 'NEWEST'
        ? new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        : (b.memberCount || 0) - (a.memberCount || 0)));
  }, [data, query, sort]);

  return (
    <div>
      <div className="filter-bar">
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search communities by name or topic…"
            aria-label="Search communities"
          />
          {query && (
            <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>
          )}
        </div>
        <select className="select" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort communities">
          <option value="POPULAR">Most members</option>
          <option value="NEWEST">Newest first</option>
        </select>
      </div>

      {error && <ErrorBox error={error} onRetry={() => setLoadKey((k) => k + 1)} />}

      {loading ? (
        <GridSkeleton count={6} lines={2} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No communities found"
          description="Try a different keyword, or start your own community and invite people in."
        />
      ) : (
        <>
          <p className="small faint mb-2">{filtered.length} open communities</p>
          <div className="grid grid-auto stagger">
            {filtered.map((c) => <CommunityCard key={c.id} community={c} />)}
          </div>
        </>
      )}
    </div>
  );
}
