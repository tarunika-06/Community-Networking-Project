import { useState } from 'react';
import { Newspaper, Send, StickyNote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { post } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { Avatar } from './ui';

export default function PostComposer({ communityId, onPosted }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [type, setType] = useState('TEXT');
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <div className="page-muted-banner fade-up">
        <StickyNote size={20} />
        <span>
          Want to join the conversation?{' '}
          <button className="btn btn-soft btn-sm" onClick={() => navigate('/register')}>
            Create a free account
          </button>{' '}
          or{' '}
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/login')}>
            sign in
          </button>
        </span>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const text = content.trim();
    if (!text || busy) return;
    setBusy(true);
    try {
      const created = await post('/api/posts', { content: text, postType: type, communityId: communityId ?? null });
      toast({ type: 'success', title: 'Published to the feed' });
      setContent('');
      onPosted?.(created);
    } catch (err) {
      toast({ type: 'error', title: 'Could not publish', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="composer fade-up" onSubmit={submit}>
      <div className="composer-row">
        <Avatar name={user.name} id={user.id} size="md" />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update, question or idea with the community…"
          aria-label="Post content"
          maxLength={2000}
        />
      </div>
      <div className="composer-foot">
        <div className="segmented" role="radiogroup" aria-label="Post type">
          <button type="button" className={type === 'TEXT' ? 'active' : ''} onClick={() => setType('TEXT')} role="radio" aria-checked={type === 'TEXT'}>
            <StickyNote size={14} /> Discussion
          </button>
          <button type="button" className={type === 'ARTICLE' ? 'active' : ''} onClick={() => setType('ARTICLE')} role="radio" aria-checked={type === 'ARTICLE'}>
            <Newspaper size={14} /> Article
          </button>
        </div>
        <button className="btn btn-primary btn-sm" type="submit" disabled={!content.trim() || busy}>
          {busy ? 'Posting…' : 'Post'}
          {!busy && <Send size={15} />}
        </button>
      </div>
    </form>
  );
}
