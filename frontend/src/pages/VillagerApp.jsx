import React, { useEffect, useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import VillagerHome from '../components/villager/VillagerHome';
import ReportSighting from '../components/villager/ReportSighting';
import VillagerAlerts from '../components/villager/VillagerAlerts';
import ReportLoss from '../components/villager/ReportLoss';
import MyClaims from '../components/villager/MyClaims';
import SafetyGuide from '../components/villager/SafetyGuide';

export default function VillagerApp() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('gir_token');
    api.get('/alerts', token).then(r => setAlertCount(r.alerts?.length || 0)).catch(() => {});
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const navItems = [
    { to: '/villager', label: 'Home', icon: '🏠', end: true },
    { to: '/villager/alerts', label: `Alerts${alertCount > 0 ? ` (${alertCount})` : ''}`, icon: '⚠️' },
    { to: '/villager/report-sighting', label: 'Report Sighting', icon: '👁️' },
    { to: '/villager/report-loss', label: 'Report Loss', icon: '🐄' },
    { to: '/villager/my-claims', label: 'My Claims', icon: '📋' },
    { to: '/villager/safety', label: 'Safety Guide', icon: '🛡️' },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>🌿 Gir Forest</h2>
          <p>Community Portal</p>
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
          <div style={{ fontSize: 11, marginBottom: 10 }}>{user?.villageName}</div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>
      <div className="main-content">
        <div className="top-bar">
          <div>
            <strong style={{ fontSize: 13 }}>🏘️ {user?.villageName}</strong>
            <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 12 }}>Forest Helpline: <strong>1926</strong></span>
          </div>
          {alertCount > 0 && <span style={{ background: '#fef2f2', color: '#dc2626', padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700 }}>⚠️ {alertCount} Active Alert{alertCount > 1 ? 's' : ''}</span>}
        </div>
        <div className="page-content">
          <Routes>
            <Route index element={<VillagerHome />} />
            <Route path="alerts" element={<VillagerAlerts />} />
            <Route path="report-sighting" element={<ReportSighting />} />
            <Route path="report-loss" element={<ReportLoss />} />
            <Route path="my-claims" element={<MyClaims />} />
            <Route path="safety" element={<SafetyGuide />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
