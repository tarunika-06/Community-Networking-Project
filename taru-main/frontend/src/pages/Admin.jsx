import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban, CalendarDays, CheckCircle2, Flag, RefreshCw, Shield, Users as UsersIcon, Activity,
} from 'lucide-react';
import { get, put } from '../lib/api';
import { useToast } from '../lib/toast';
import { fmtDate, roleLabel } from '../lib/format';
import { Avatar, BarChart, EmptyState, ErrorBox, PageHead, RoleBadge, Spinner, Stat } from '../components/ui';

export default function Admin() {
  const { toast } = useToast();
  const [users, setUsers] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [u, events, communities, flagged] = await Promise.all([
        get('/api/admin/users'),
        get('/api/events'),
        get('/api/communities'),
        get('/api/posts/flagged').catch(() => []),
      ]);
      setUsers(u || []);
      setStats({ events: (events || []).length, communities: (communities || []).length, flagged: (flagged || []).length });
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const roleDist = useMemo(() => {
    const map = {};
    (users || []).forEach((u) => { map[u.role] = (map[u.role] || 0) + 1; });
    const colors = {
      ADMIN: '#4f46e5', COMMUNITY_MANAGER: '#8b5cf6', MODERATOR: '#d946ef',
      EVENT_ORGANISER: '#f59e0b', MEMBER: '#38bdf8', GUEST: '#94a3b8',
    };
    return Object.entries(map).map(([role, count]) => ({ label: roleLabel(role), value: count, color: colors[role] || '#94a3b8' }));
  }, [users]);

  const deactivate = async (u) => {
    if (!window.confirm(`Deactivate ${u.name}? They will be signed out and unable to log in.`)) return;
    setBusyId(u.id);
    try {
      await put(`/api/admin/users/${u.id}/deactivate`);
      toast({ type: 'success', title: `${u.name} deactivated` });
      load();
    } catch (e) {
      toast({ type: 'error', title: 'Could not deactivate user', message: e.message });
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = (users || []).filter((u) => u.active).length;

  return (
    <div className="page">
      <div className="container">
        <PageHead
          title="Admin panel"
          sub="Platform oversight: members, roles, content health and moderation."
          actions={<button className="btn btn-outline btn-sm" onClick={load}><RefreshCw size={15} /> Refresh</button>}
        />

        {error && <ErrorBox error={error} onRetry={load} />}

        {!users && !error ? <Spinner label="Loading platform data…" /> : users && (
          <>
            <div className="grid grid-dash stagger">
              <Stat icon={UsersIcon} num={users.length} label="Total members" iconTone="i-violet" />
              <Stat icon={CheckCircle2} num={activeCount} label="Active accounts" iconTone="i-green" />
              <Stat icon={CalendarDays} num={stats?.events ?? '…'} label="Events (all time)" iconTone="i-blue" />
              <Stat icon={Shield} num={stats?.communities ?? '…'} label="Communities" iconTone="i-amber" />
              <Stat icon={Flag} num={stats?.flagged ?? 0} label="Flagged posts" iconTone="i-rose" />
            </div>

            <div className="split mt-3" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px' }}>
              <div className="card card-pad">
                <div className="panel-head">
                  <h2>Members</h2>
                  <span className="badge badge-neutral">{roleDist.length} roles</span>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Role</th>
                        <th>Phone</th>
                        <th>Joined</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <div className="row" style={{ gap: 10 }}>
                              <Avatar name={u.name} id={u.id} size="sm" />
                              <div>
                                <strong style={{ fontSize: '0.92rem', display: 'block' }}>{u.name}</strong>
                                <span className="small faint">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td><RoleBadge role={u.role} /></td>
                          <td className="tnum">{u.phoneNumber}</td>
                          <td className="small muted">{fmtDate(u.createdDate)}</td>
                          <td>
                            {u.active ? <span className="badge badge-success"><span className="dot" /> Active</span> : <span className="badge badge-danger">Inactive</span>}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {u.active ? (
                              <button className="btn btn-sm btn-danger" onClick={() => deactivate(u)} disabled={busyId === u.id} title={`Deactivate ${u.name}`}>
                                <Ban size={14} /> Deactivate
                              </button>
                            ) : (
                              <span className="small faint">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="stack">
                <div className="card card-pad">
                  <span className="section-label">Members by role</span>
                  <BarChart data={roleDist} height={150} format={(n) => n} />
                  <p className="small faint mt-1">Distribution across the {roleDist.length} platform roles</p>
                </div>

                <div className="card card-pad">
                  <span className="section-label"><Activity size={14} /> System health</span>
                  <div className="kv">
                    <span className="kv-icon"><CheckCircle2 size={18} /></span>
                    <div>
                      <div className="kv-label">API status</div>
                      <div className="kv-value">Operational · JWT secured</div>
                    </div>
                  </div>
                  <div className="kv">
                    <span className="kv-icon"><Flag size={18} /></span>
                    <div>
                      <div className="kv-label">Moderation queue</div>
                      <div className="kv-value">
                        {stats?.flagged ?? 0} flagged post(s) —{' '}
                        <Link to="/moderation" className="link-inline">review now →</Link>
                      </div>
                    </div>
                  </div>
                  <div className="kv">
                    <span className="kv-icon"><UsersIcon size={18} /></span>
                    <div>
                      <div className="kv-label">Engagement</div>
                      <div className="kv-value">{activeCount} of {users.length} members active</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
