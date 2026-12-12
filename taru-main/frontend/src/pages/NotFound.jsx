import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container">
        <div className="notfound fade-up">
          <div className="nf-code">404</div>
          <h1 style={{ fontSize: '1.8rem', marginTop: 8 }}>This page wandered off</h1>
          <p className="muted" style={{ marginTop: 10, maxWidth: 440, marginInline: 'auto' }}>
            The page you’re looking for doesn’t exist — maybe it was archived, or the link has a typo.
            Let’s get you back to the community.
          </p>
          <div className="row wrap mt-3" style={{ justifyContent: 'center', gap: 10 }}>
            <Link to="/" className="btn btn-primary"><Home size={16} /> Back home</Link>
            <Link to="/discover" className="btn btn-outline"><Compass size={16} /> Discover events</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
