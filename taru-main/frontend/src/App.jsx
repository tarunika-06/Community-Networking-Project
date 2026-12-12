import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { GuestOnly, RequireAuth, RoleGuard } from './components/Guards';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Discover from './pages/Discover';
import Feed from './pages/Feed';
import Dashboard from './pages/Dashboard';
import EventDetail from './pages/EventDetail';
import CommunityDetail from './pages/CommunityDetail';
import CreateEvent from './pages/CreateEvent';
import CreateCommunity from './pages/CreateCommunity';
import Profile from './pages/Profile';
import Moderation from './pages/Moderation';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/communities/:id" element={<CommunityDetail />} />

        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/events/new" element={<RequireAuth><CreateEvent /></RequireAuth>} />
        <Route path="/communities/new" element={<RequireAuth><CreateCommunity /></RequireAuth>} />
        <Route
          path="/moderation"
          element={
            <RoleGuard roles={['MODERATOR', 'COMMUNITY_MANAGER', 'ADMIN']}>
              <Moderation />
            </RoleGuard>
          }
        />
        <Route
          path="/admin"
          element={
            <RoleGuard roles={['ADMIN']}>
              <Admin />
            </RoleGuard>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
