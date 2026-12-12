import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Rss, TrendingUp } from 'lucide-react';
import { get } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { communityEmoji, plural } from '../lib/format';
import { resolveMembers } from '../lib/hooks';
import { EmptyState, ErrorBox, PageLoader, PageHead } from '../components/ui';
import PostCard from '../components/PostCard';
import PostComposer from '../components/PostComposer';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState(null);
  const [communities, setCommunities] = useState([]);

  const loadFeed = useCallback(() => {
    get('/api/feed')
      .then(async (list) => {
        const resolved = list || [];
        // Resolve author names before rendering so post cards show real names.
        await resolveMembers([...new Set(resolved.map((p) => p.authorId))]);
        setPosts(resolved);
      })
      .catch((e) => setError(e));
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  useEffect(() => {
    // Full public community list: used for the sidebar AND to label each feed post
    // with its community chip (the backend feed only emits public-community posts).
    get('/api/communities/discover')
      .then((list) => setCommunities(list || []))
      .catch(() => {});
  }, []);

  const visible = useMemo(() => (posts || []).filter((p) => !p.deleted), [posts]);
  const communityById = useMemo(() => new Map((communities || []).map((c) => [c.id, c])), [communities]);

  // local bump to re-render post cards after mutations (PostCard updates its own counts via props)
  const [rev, setRev] = useState(0);
  const bump = () => setRev((r) => r + 1);

  return (
    <div className="page">
      <div className="container">
        <PageHead
          title="Community Feed"
          sub="Articles, polls and discussions from members across the platform. Be kind, be curious."
          actions={<span className="badge badge-brand"><Rss size={13} /> {visible.length ? plural(visible.length, 'post') : 'live'}</span>}
        />

        <div className="feed-layout">
          <div>
            <div className="mb-3">
              <PostComposer onPosted={loadFeed} />
            </div>

            {error && <ErrorBox error={error} onRetry={loadFeed} />}

            {!posts && !error ? (
              <PageLoader label="Loading the feed…" />
            ) : visible.length === 0 && !error ? (
              <EmptyState
                icon={Rss}
                title="Nothing here yet"
                description="Be the first to share something with the community."
              />
            ) : (
              <div className="stack stagger">
                {visible.map((p) => (
                  <PostCard key={`${p.id}-${rev}`} post={p} community={communityById.get(p.communityId)} onChanged={bump} />
                ))}
              </div>
            )}
          </div>

          <aside className="feed-side">
            <div className="card card-pad">
              <span className="section-label">🔥 Trending communities</span>
              <div className="stack" style={{ gap: 4 }}>
                {communities.slice(0, 5).map((c, i) => (
                  <Link key={c.id} to={`/communities/${c.id}`} className="row" style={{ padding: '9px 8px', borderRadius: 10, color: 'inherit' }}>
                    <span style={{ width: 26, textAlign: 'center' }} aria-hidden="true">{communityEmoji(c.id)}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontSize: '0.9rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</strong>
                      <span className="small faint">{plural(c.memberCount ?? 0, 'member')}</span>
                    </div>
                    <span className="faint small tnum">{i + 1}</span>
                  </Link>
                ))}
              </div>
              <Link to="/discover?tab=communities" className="link-inline small">Browse all communities →</Link>
            </div>

            {user && (
              <div className="card card-pad mt-2" style={{ background: 'var(--grad-soft)', borderColor: 'var(--brand-100)' }}>
                <span className="section-label" style={{ marginBottom: 8 }}>Host something</span>
                <p className="small muted" style={{ marginBottom: 10 }}>
                  Got an idea worth gathering people for? Publish an event in a couple of minutes.
                </p>
                <Link to="/events/new" className="btn btn-primary btn-sm btn-block"><TrendingUp size={15} /> Create an event</Link>
                <Link to="/communities/new" className="btn btn-outline btn-sm btn-block mt-1">Start a community</Link>
              </div>
            )}

            <div className="card card-pad mt-2">
              <span className="section-label">Community guidelines</span>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem', color: 'var(--muted)' }}>
                <li>Be respectful — disagree with ideas, never people.</li>
                <li>No spam, scams or unsafe links.</li>
                <li>Flag content that breaks these rules; moderators review every report.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
