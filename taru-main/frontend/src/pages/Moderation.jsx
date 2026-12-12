import { useCallback, useEffect, useState } from 'react';
import { Ban, Check, Flag, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { del, get, put } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { communityEmoji, timeAgo } from '../lib/format';
import { memberOf, resolveMembers } from '../lib/hooks';
import { Avatar, EmptyState, ErrorBox, PageHead, Spinner } from '../components/ui';

export default function Moderation() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    get('/api/posts/flagged')
      .then(async (list) => {
        const resolved = list || [];
        await resolveMembers([...new Set(resolved.map((p) => p.authorId))]);
        setPosts(resolved);
      })
      .catch(setError);
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (id, kind) => {
    if (kind === 'delete' && !window.confirm('Delete this post permanently?')) return;
    setBusyId(id);
    try {
      if (kind === 'approve') {
        await put(`/api/posts/${id}/clear-flag`);
        toast({ type: 'success', title: 'Post approved', message: 'Flag cleared — content stays up.' });
      } else {
        await del(`/api/posts/${id}`);
        toast({ type: 'success', title: 'Post removed' });
      }
      setPosts((list) => list.filter((p) => p.id !== id));
    } catch (e) {
      toast({ type: 'error', title: 'Action failed', message: e.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <PageHead
          title="Moderation queue"
          sub="Posts reported by members land here. Review them — approve keeps the content, remove deletes it."
          actions={
            <button className="btn btn-outline btn-sm" onClick={load}><RefreshCw size={15} /> Refresh</button>
          }
        />

        {error && <ErrorBox error={error} onRetry={load} />}

        {!posts && !error ? (
          <Spinner label="Loading reported posts…" />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="Queue is clear 🎉"
            description="No posts are currently flagged. Great community behaviour!"
          />
        ) : (
          <div className="stack">
            <p className="small muted">
              <Flag size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> {posts.length} reported post{posts.length === 1 ? '' : 's'} awaiting review
            </p>
            {posts.map((p) => (
              <ModRow key={p.id} post={p} busy={busyId === p.id} onAct={act} />
            ))}
          </div>
        )}

        <div className="alert alert-info mt-3" style={{ maxWidth: 720 }}>
          <ShieldCheck size={18} />
          <div>
            <strong>Moderation policy</strong>
            <p className="small">You’re acting as {user?.role.replace(/_/g, ' ').toLowerCase()} — decisions are logged with your identity.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModRow({ post, busy, onAct }) {
  const author = memberOf(post.authorId);
  const communityEmojiIcon = post.communityId ? communityEmoji(post.communityId) : '🌐';

  return (
    <article className="card card-pad flagged-row fade-up">
      <div className="row-between wrap" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 11, minWidth: 0 }}>
          <Avatar name={author?.name || 'Member'} id={post.authorId} size="md" />
          <div style={{ minWidth: 0 }}>
            <strong style={{ fontSize: '0.95rem' }}>{author?.name || 'Member'}</strong>
            <div className="small faint">
              {author ? `${author.role.replace(/_/g, ' ')} · ` : ''}{timeAgo(post.createdAt)} · {communityEmojiIcon} community #{post.communityId || 'global'}
            </div>
          </div>
        </div>
        <span className="badge badge-warn"><Flag size={11} /> Reported</span>
      </div>

      <p className="post-content" style={{ background: 'var(--warn-bg)', border: '1px solid #fde68a', padding: '12px 14px', borderRadius: 12 }}>
        {post.content}
      </p>

      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn btn-success btn-sm" style={{ background: 'var(--ok)', color: '#fff' }} disabled={busy} onClick={() => onAct(post.id, 'approve')}>
          <Check size={15} /> Approve — keep
        </button>
        <button className="btn btn-danger-solid btn-sm" disabled={busy} onClick={() => onAct(post.id, 'delete')}>
          <Trash2 size={15} /> Remove post
        </button>
        <span className="small faint" style={{ marginLeft: 'auto' }}>
          {busy && <Ban size={12} style={{ display: 'inline', verticalAlign: '-2px' }} />} Likes {post.likeCount} · comments {post.commentCount}
        </span>
      </div>
    </article>
  );
}
