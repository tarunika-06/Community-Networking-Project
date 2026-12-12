import { Outlet, Link } from 'react-router-dom';
import Navbar from './Navbar';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="brand" style={{ color: '#fff' }}>
            <span className="brand-mark">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="7" cy="8" r="3" /><circle cx="17" cy="8" r="3" /><circle cx="12" cy="17" r="3" />
                <path d="M9.4 9.6 11 14M14.6 9.6 13 14M9.4 9.6h5.2M11 14l1 3" />
              </svg>
            </span>
            <span style={{ color: '#fff' }}>Sangam</span>
          </div>
          <p>
            Community Networking &amp; Events Discovery Platform — connect with people nearby, discover
            events, and build communities that matter.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link to="/discover">Discover events</Link></li>
            <li><Link to="/discover?tab=communities">Communities</Link></li>
            <li><Link to="/feed">Community feed</Link></li>
            <li><Link to="/dashboard">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4>Account</h4>
          <ul>
            <li><Link to="/login">Sign in</Link></li>
            <li><Link to="/register">Create account</Link></li>
            <li><Link to="/profile">My profile</Link></li>
          </ul>
        </div>
        <div>
          <h4>Platform</h4>
          <ul>
            <li><Link to="/discover">Events near me</Link></li>
            <li><Link to="/feed">Member feed</Link></li>
            <li><Link to="/moderation">Community guidelines</Link></li>
            <li><Link to="/">About Sangam</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Community Networking and Events Discovery Platform. All rights reserved.</span>
        <span className="footer-emoji-strip" aria-hidden="true">🤝 🎟️ 🎨 🚀</span>
        <span>Built with Spring Boot · React</span>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
