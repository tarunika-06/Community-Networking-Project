import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Archive, CalendarDays, CheckCircle2, Info, Lock, MessageSquareText, UserPlus, Users,
} from 'lucide-react';
import { del, get, put } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { resolveMembers } from '../lib/hooks';
import { ErrorBox, PageLoader, RoleBadge } from '../components/ui';
import { Avatar, EmptyState, MemberFace } from '../components/ui';
import { communityEmoji, fmtDate, plural } from '../lib/format';
import PostCard from '../components/PostCard';
import PostComposer from '../components/PostComposer';

const GRADS = [
  'linear-gradient(135deg,#312e81,#4f46e5 55%,#a855f7)',
  'linear-gradient(135deg,#0c4a6e,#0284c7 60%,#22d3ee)',
  'linear-gradient(135deg,#14532d,#16a34a 60%,#86efac)',
  'linear-gradient(135deg,#7c2d12,#ea580c 55%,#fbbf24)',
  'linear-gradient(135deg,#831843,#db2777 55%,#f9a8d4)',
  'linear-gradient(135deg,#312e81,#6366f1 55%,#f472b6)',
];

export default function CommunityDetail() {
  const { id } = useParams();
  const { user, isAuthed, isAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [postError, setPostError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('posts');

  const loadPosts = useCallback(() => {
    get(`/api/posts/community/${id}`)
      .then(async (list) => {
        const resolved = list || [];
        await resolveMembers(resolved.map((p) => p.authorId));
        setPosts(resolved);
        setPostError(null);
      })
      .catch((e) => setPostError(e));
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    get(`/api/communities/${id}`)
      .then((c) => {
        if (!cancelled) {
          setCommunity(c);
          setJoined(localStorage.getItem(`sangam.joined.${user?.id ?? 'anon'}.${c.id}`) === '1');
        }
      })
      .catch((e) => { if (!cancelled) setError(e); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, user?.id]);

  // Load posts once the community is known & visible.
  useEffect(() => {
    if (community) loadPosts();
  }, [community, loadPosts]);

  const isManager = user && community && user.id === community.managerId;
  const canManage = isManager || isAdmin;
  const grad = GRADS[Number(id || 0) % GRADS.length];

  const visiblePosts = useMemo(() => (community ? posts.filter((p) => !p.deleted) : []), [community, posts]);

  const join = async () => {
    if (!isAuthed) {
      navigate('/login', { state: { from: `/communities/${id}` } });
      return;
    }
    if (joined || busy) return;
    setBusy(true);
    try {
      const updated = await put(`/api/communities/${id}/join`);
      setCommunity(updated);
      localStorage.setItem(`sangam.joined.${user.id}.${updated.id}`, '1');
      setJoined(true);
      toast({ type: 'success', title: `Welcome to ${updated.name}!` });
    } catch (e) {
      toast({ type: 'error', title: 'Could not join', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const archive = async () => {
    if (!window.confirm(`Archive "${community.name}"? Members will no longer discover it.`)) return;
    setBusy(true);
    try {
      await del(`/api/communities/${id}`);
      setCommunity((c) => ({ ...c, status: 'ARCHIVED' }));
      toast({ type: 'success', title: 'Community archived' });
    } catch (e) {
      toast({ type: 'error', title: 'Could not archive', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="page"><PageLoader label="Loading community…" /></div>;

  if (error) {
    return (
      <div className="page">
        <div className="container">
          <ErrorBox error={error} />
          <div className="alert alert-info mt-2" style={{ maxWidth: 560 }}>
            <Lock size={18} />
            <div>
              This is a <strong>private community</strong>. Sign in to request access.
              <div className="row mt-1">
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/login', { state: { from: `/communities/${id}` } })}>Sign in</button>
                <Link to="/register" className="btn btn-outline btn-sm">Create account</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!community) return null;

  const archived = community.status === 'ARCHIVED';

  return (
    <div className="page">
      <div className="container">
        <Link to="/discover?tab=communities" className="back-link"><ArrowLeft size={16} /> Communities</Link>

        <div className="detail-hero fade-up" style={{ background: grad }}>
          <div className="emblem" aria-hidden="true">{communityEmoji(community.id)}</div>
          <div className="row wrap" style={{ gap: 8 }}>
            {community.private ? <span className="badge"><Lock size={12} /> Private</span> : <span className="badge">Public</span>}
            {archived && <span className="badge" style={{ background: 'rgba(148,163,184,0.6)' }}>Archived</span>}
            <span className="badge"><Users size={12} /> {plural(community.memberCount ?? 0, 'member')}</span>
          </div>
          <h1>{community.name}</h1>
          <div className="row wrap" style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.92rem', gap: 14 }}>
            <MemberFace id={community.managerId}>
              {(manager) => manager && (
                <span className="row" style={{ gap: 7 }}>
                  <Avatar name={manager.name} id={manager.id} size="sm" />
                  Managed by {manager.name}
                </span>
              )}
            </MemberFace>
            <span className="row" style={{ gap: 6 }}><CalendarDays size={15} /> Active since {fmtDate(community.createdAt)}</span>
          </div>
        </div>

        <div className="row wrap mb-2" style={{ gap: 10 }}>
          {archived ? (
            <span className="badge badge-neutral"><Archive size={13} /> Archived — read only</span>
          ) : joined ? (
            <span className="badge badge-success" style={{ fontSize: '0.9rem', padding: '9px 16px' }}><CheckCircle2 size={15} /> You’re a member</span>
          ) : (
            <button className="btn btn-primary" onClick={join} disabled={busy || joined}>
              <UserPlus size={17} /> {!isAuthed ? 'Sign in to join' : 'Join community'}
            </button>
          )}
          {canManage && !archived && (
            <button className="btn btn-danger" onClick={archive} disabled={busy}>
              <Archive size={16} /> Archive community
            </button>
          )}
        </div>

        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'posts'} className={`tab-btn ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>
            <MessageSquareText size={16} /> Posts {visiblePosts.length > 0 && <span className="faint">({visiblePosts.length})</span>}
          </button>
          <button role="tab" aria-selected={tab === 'about'} className={`tab-btn ${tab === 'about' ? 'active' : ''}`} onClick={() => setTab('about')}>
            <Info size={16} /> About
          </button>
        </div>

        {tab === 'about' ? (
          <div className="split" style={{ gridTemplateColumns: 'minmax(0,1fr) 320px' }}>
            <div className="card card-pad">
              <span className="section-label">About {community.name}</span>
              <p style={{ color: 'var(--ink-2)', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
                {community.description || 'No description yet.'}
              </p>
            </div>
            <div className="card card-pad">
              <span className="section-label">Quick facts</span>
              <div className="kv">
                <span className="kv-icon"><Users size={18} /></span>
                <div>
                  <div className="kv-label">Members</div>
                  <div className="kv-value tnum">{plural(community.memberCount ?? 0, 'member')}</div>
                </div>
              </div>
              <div className="kv">
                <span className="kv-icon"><Lock size={18} /></span>
                <div>
                  <div className="kv-label">Visibility</div>
                  <div className="kv-value">{community.private ? 'Private — by request' : 'Public — anyone can join'}</div>
                </div>
              </div>
              <div className="kv">
                <span className="kv-icon"><CalendarDays size={18} /></span>
                <div>
                  <div className="kv-label">Created</div>
                  <div className="kv-value">{fmtDate(community.createdAt)}</div>
                </div>
              </div>
              <MemberFace id={community.managerId}>
                {(manager) => manager && (
                  <div className="kv">
                    <span className="kv-icon" style={{ overflow: 'hidden', padding: 0 }}><Avatar name={manager.name} id={manager.id} size="md" /></span>
                    <div>
                      <div className="kv-label">Community manager</div>
                      <div className="kv-value">{manager.name}</div>
                      <div className="mt-1"><RoleBadge role={manager.role} /></div>
                    </div>
                  </div>
                )}
              </MemberFace>
            </div>
          </div>
        ) : (
          <div style={{ maxWidth: 720 }}>
            {archived ? (
              <div className="alert alert-warn mb-2"><Archive size={17} /> This community is archived — posting is disabled.</div>
            ) : (
              <div className="mb-3"><PostComposer communityId={community.id} onPosted={loadPosts} /></div>
            )}

            {postError && <ErrorBox error={postError} onRetry={loadPosts} />}

            {!postError && visiblePosts.length === 0 && (
              <EmptyState
                icon={MessageSquareText}
                title="No posts yet"
                description="Be the first to start a conversation in this community."
              />
            )}

            <div className="stack">
              {visiblePosts.map((p) => (
                <PostCard key={p.id} post={p} community={community} onChanged={loadPosts} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
