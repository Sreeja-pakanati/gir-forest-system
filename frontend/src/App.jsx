import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import VillagerApp from './pages/VillagerApp';
import OfficialApp from './pages/OfficialApp';
import AdminApp from './pages/AdminApp';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" /></div>;

  return (
    <BrowserRouter>
      <div className="demo-banner">⚠️ DEMO MODE — SYNTHETIC DATA — All incidents, sightings, and statistics are simulated for demonstration purposes only</div>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/villager/*" element={<PrivateRoute roles={['VILLAGER']}><VillagerApp /></PrivateRoute>} />
        <Route path="/official/*" element={<PrivateRoute roles={['FOREST_OFFICIAL', 'ADMIN']}><OfficialApp /></PrivateRoute>} />
        <Route path="/admin/*" element={<PrivateRoute roles={['ADMIN']}><AdminApp /></PrivateRoute>} />
        <Route path="/" element={
          user ? (
            user.role === 'VILLAGER' ? <Navigate to="/villager" replace /> :
            user.role === 'ADMIN' ? <Navigate to="/admin" replace /> :
            <Navigate to="/official" replace />
          ) : <Navigate to="/login" replace />
        } />
      </Routes>
    </BrowserRouter>
  );
}
