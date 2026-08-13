import React from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminApp() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo"><h2>🌿 Gir Forest</h2><p>Admin Portal</p></div>
        <nav className="sidebar-nav">
          {[
            { to: '/admin', label: 'Overview', icon: '📊', end: true },
            { to: '/official/incidents', label: 'Incidents', icon: '🚨' },
            { to: '/official/hotspots', label: 'Analytics', icon: '🗺️' },
            { to: '/official/demo', label: 'Demo', icon: '▶️' },
          ].map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="icon">{item.icon}</span><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div style={{ marginBottom: 8, fontSize: 12, opacity: 0.8 }}>👤 {user?.name}</div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>
      <div className="main-content">
        <div className="top-bar">
          <strong style={{ fontSize: 13 }}>System Administration</strong>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Admin: {user?.name}</span>
        </div>
        <div className="page-content">
          <Routes>
            <Route index element={<AdminOverview />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function AdminOverview() {
  const { token } = useAuth();
  const [log, setLog] = React.useState([]);
  React.useEffect(() => {
    const t = token || localStorage.getItem('gir_token');
    import('../utils/api').then(({ default: api }) => {
      api.get('/dashboard/audit', t).then(r => setLog(r.auditLog || [])).catch(() => {});
    });
  }, []);

  return (
    <div>
      <div className="page-header"><h1>System Administration</h1><p>Audit log, system health, and configuration.</p></div>
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16, fontSize: 14, fontWeight: 700 }}>System Health</h3>
        <div className="stat-grid">
          {[['API Status','✅ Online'],['Data Mode','SYNTHETIC DEMO'],['Granite AI','Demo/Mock Mode'],['Auth','JWT Active']].map(([l, v]) => (
            <div key={l} className="stat-card"><div className="stat-value" style={{ fontSize: 16 }}>{v}</div><div className="stat-label">{l}</div></div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 16, fontSize: 14, fontWeight: 700 }}>Recent Audit Log</h3>
        <table><thead><tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th></tr></thead>
          <tbody>{log.slice(0, 20).map(e => (
            <tr key={e.id}><td style={{ fontSize: 11 }}>{new Date(e.timestamp).toLocaleTimeString()}</td><td>{e.userId}</td><td><code style={{ fontSize: 11 }}>{e.action}</code></td><td>{e.entityType}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
