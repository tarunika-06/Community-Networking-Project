import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Heart, MessageCircle, Newspaper, Rss, ShieldCheck, Trash2, BarChart3 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { del, post, put } from '../lib/api';
import { communityEmoji, timeAgo } from '../lib/format';
import { memberOf } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { Avatar } from './ui';

const TYPE_ICON = { ARTICLE: Newspaper, POLL: BarChart3, IMAGE: Rss, TEXT: Rss };
const TYPE_LABEL = { ARTICLE: 'Article', POLL: 'Poll', IMAGE: 'Photo', TEXT: 'Discussion' };

export default function PostCard({ post, community, onChanged }) {
  const { user, isAuthed, canModerate } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const author = memberOf(post.authorId);
  const TypeIcon = TYPE_ICON[post.postType] || Rss;
  const isMine = user && user.id === post.authorId;
  const likedKey = `like:${post.id}`;
  const [liked, setLiked] = useState(() => localStorage.getItem(`sangam.${user?.id ?? 'anon'}.${likedKey}`) === '1');

  const canDelete = isMine || canModerate;

  const authorName = author?.name || (isMine ? user.name : 'Member');
  const authorRole = author?.role || '';

  const typeColor = useMemo(() => {
    const map = {
      ARTICLE: { bg: '#f5f3ff', fg: '#7c3aed' },
      POLL: { bg: '#fff1f2', fg: '#be123c' },
      IMAGE: { bg: '#eff6ff', fg: '#2563eb' },
      TEXT: { bg: '#eef1f6', fg: '#475467' },
    };
    return map[post.postType] || map.TEXT;
  }, [post.postType]);

  const doLike = async () => {
    if (!isAuthed) return;
    if (liked) return;
    setBusy(true);
    try {
      const updated = await put(`/api/posts/${post.id}/like`);
      localStorage.setItem(`sangam.${user.id}.${likedKey}`, '1');
      setLiked(true);
      onChanged?.(updated);
    } catch (e) {
      toast({ type: 'error', title: 'Could not like post', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const doReport = async () => {
    if (!isAuthed) return;
    setBusy(true);
    try {
      const updated = await post(`/api/posts/${post.id}/report`);
      onChanged?.(updated);
      toast({ type: 'success', title: 'Post reported', message: 'Thanks — our moderators will review it.' });
    } catch (e) {
      toast({ type: 'error', title: 'Could not report post', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const doDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    setBusy(true);
    try {
      await del(`/api/posts/${post.id}`);
      toast({ type: 'success', title: 'Post deleted' });
      onChanged?.({ deleted: true });
    } catch (e) {
      toast({ type: 'error', title: 'Could not delete post', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="post-card fade-up">
      <div className="post-head">
        <Avatar name={authorName} id={post.authorId} size="md" />
        <div className="post-author">
          <strong>{authorName}</strong>
          <span>
            {authorRole ? `${authorRole.replace(/_/g, ' ')} · ` : ''}
            {timeAgo(post.createdAt)}
          </span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          {post.flagged && (
            <span className="badge badge-warn"><Flag size={11} /> Flagged</span>
          )}
          <span className="post-type-chip" style={{ background: typeColor.bg, color: typeColor.fg }}>
            <TypeIcon size={12} /> {TYPE_LABEL[post.postType] || post.postType}
          </span>
        </div>
      </div>

      {community && (
        <Link
          to={`/communities/${community.id}`}
          className="ev-meta mt-2"
          style={{ fontSize: '0.8rem', color: 'var(--brand-600)', fontWeight: 700, display: 'inline-flex' }}
        >
          <span aria-hidden="true">{communityEmoji(community.id)}</span> {community.name}
        </Link>
      )}

      <p className="post-content">{post.content}</p>

      <div className="post-actions">
        <button className={`action-btn ${liked ? 'liked' : ''}`} onClick={doLike} disabled={!isAuthed || busy || liked} title={isAuthed ? (liked ? 'Liked' : 'Like') : 'Sign in to like'}>
          <Heart size={17} /> {post.likeCount}
        </button>
        <span className="action-btn" title="Comments are coming soon" style={{ cursor: 'default' }}>
          <MessageCircle size={17} /> {post.commentCount || 0}
        </span>
        {isAuthed && !isMine && !canModerate && (
          <button className={`action-btn ${post.flagged ? 'flagged' : ''}`} onClick={doReport} disabled={busy || post.flagged} title="Report to moderators">
            <Flag size={16} /> {post.flagged ? 'Reported' : 'Report'}
          </button>
        )}
        {canDelete && (
          <button className="action-btn danger-hover" onClick={doDelete} disabled={busy} title="Delete post" style={{ marginLeft: 'auto' }}>
            <Trash2 size={16} /> Delete
          </button>
        )}
        {canModerate && post.flagged && (
          <span className="action-btn" style={{ cursor: 'default' }}>
            <ShieldCheck size={16} /> In review
          </span>
        )}
      </div>
    </article>
  );
}
