import React from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import OfficialDashboard from '../components/official/OfficialDashboard';
import IncidentManagement from '../components/official/IncidentManagement';
import SightingsPanel from '../components/official/SightingsPanel';
import AlertsManagement from '../components/official/AlertsManagement';
import ClaimsReview from '../components/official/ClaimsReview';
import HotspotMap from '../components/official/HotspotMap';
import DemoWorkflow from '../components/official/DemoWorkflow';

export default function OfficialApp() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { await logout(); navigate('/login'); };

  const navItems = [
    { to: '/official', label: 'Dashboard', icon: '📊', end: true },
    { to: '/official/incidents', label: 'Incidents', icon: '🚨' },
    { to: '/official/sightings', label: 'Sightings & Risk', icon: '🦁' },
    { to: '/official/alerts', label: 'Alerts', icon: '⚠️' },
    { to: '/official/claims', label: 'Claims Review', icon: '📋' },
    { to: '/official/hotspots', label: 'Hotspot Map', icon: '🗺️' },
    { to: '/official/demo', label: 'Demo Workflow', icon: '▶️' },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>🌿 Gir Forest</h2>
          <p>Forest Department Portal</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div style={{ marginBottom: 8, fontSize: 12, opacity: 0.8 }}>👤 {user?.name}</div>
          <div style={{ fontSize: 11, marginBottom: 10, opacity: 0.6 }}>{user?.badge} · {user?.range}</div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>
      <div className="main-content">
        <div className="top-bar">
          <div>
            <strong style={{ fontSize: 13 }}>Gujarat Forest Department — Gir Division</strong>
            <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 12 }}>Control Room: 1926</span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Logged in as <strong>{user?.name}</strong> ({user?.role})</span>
        </div>
        <div className="page-content">
          <Routes>
            <Route index element={<OfficialDashboard />} />
            <Route path="incidents/*" element={<IncidentManagement />} />
            <Route path="sightings" element={<SightingsPanel />} />
            <Route path="alerts" element={<AlertsManagement />} />
            <Route path="claims" element={<ClaimsReview />} />
            <Route path="hotspots" element={<HotspotMap />} />
            <Route path="demo" element={<DemoWorkflow />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
