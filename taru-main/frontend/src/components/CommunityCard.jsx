import { Link } from 'react-router-dom';
import { Lock, Users } from 'lucide-react';
import { communityEmoji, plural } from '../lib/format';

const GRADIENTS = [
  'linear-gradient(120deg, #e0e7ff, #ede9fe 60%, #fae8ff)',
  'linear-gradient(120deg, #dbeafe, #e0f2fe 55%, #ecfeff)',
  'linear-gradient(120deg, #dcfce7, #ecfdf5 55%, #f0fdfa)',
  'linear-gradient(120deg, #fef3c7, #ffedd5 55%, #fff7ed)',
  'linear-gradient(120deg, #fce7f3, #fdf2f8 55%, #fff1f2)',
  'linear-gradient(120deg, #ede9fe, #f5f3ff 50%, #eef2ff)',
];

export default function CommunityCard({ community }) {
  const { id, name, description, memberCount, private: isPrivate, status } = community;
  const grad = GRADIENTS[Number(id) % GRADIENTS.length];
  const archived = status === 'ARCHIVED';

  return (
    <Link to={`/communities/${id}`} className="com-card" style={archived ? { opacity: 0.7 } : undefined}>
      <div className="com-cover" style={{ background: grad }}>
        <span className="com-emoji" aria-hidden="true">{communityEmoji(id)}</span>
        {isPrivate && (
          <span className="badge" title="Private community">
            <Lock size={11} /> Private
          </span>
        )}
        {archived && <span className="badge">Archived</span>}
      </div>
      <div className="com-body">
        <div>
          <h3>{name}</h3>
          <div className="ev-meta mt-1">
            <Users size={14} /> {plural(memberCount ?? 0, 'member')}
          </div>
        </div>
        {description && <p className="com-desc">{description}</p>}
      </div>
    </Link>
  );
}
