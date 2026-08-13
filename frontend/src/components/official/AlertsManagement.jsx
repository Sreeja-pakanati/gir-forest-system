import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS, formatDate } from '../../utils/constants';

export default function AlertsManagement() {
  const token = localStorage.getItem('gir_token');
  const [alerts, setAlerts] = useState([]);
  const [villages, setVillages] = useState([]);
  const [form, setForm] = useState({ villageId: '', riskLevel: 'HIGH', species: 'Asiatic Lion', source: 'VERIFIED_SIGHTING' });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    Promise.all([
      api.get('/alerts/all', token),
      api.get('/dashboard/villages', token),
    ]).then(([a, v]) => {
      setAlerts(a.alerts || []);
      setVillages(v.villages || []);
    }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  async function createAlert(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/alerts', { ...form, riskScore: 70 }, token);
      setShowForm(false);
      load();
    } catch (err) { alert(err.message); } finally { setCreating(false); }
  }

  async function deactivate(id) {
    await api.patch(`/alerts/${id}/deactivate`, {}, token);
    load();
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div><h1>⚠️ Alerts Management</h1><p>Manage wildlife alerts for villages</p></div>
          <button className="btn btn-primary" onClick={() => setShowForm(p => !p)}>+ Create Alert</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20, background: '#f7faf7' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Create Manual Alert</h3>
          <form onSubmit={createAlert}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Village *</label>
                <select className="form-control" value={form.villageId} onChange={e => setForm(p => ({ ...p, villageId: e.target.value }))} required>
                  <option value="">Select village...</option>
                  {villages.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Risk Level *</label>
                <select className="form-control" value={form.riskLevel} onChange={e => setForm(p => ({ ...p, riskLevel: e.target.value }))}>
                  {['LOW','MEDIUM','HIGH','CRITICAL'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Species *</label>
                <select className="form-control" value={form.species} onChange={e => setForm(p => ({ ...p, species: e.target.value }))}>
                  <option value="Asiatic Lion">Asiatic Lion</option>
                  <option value="Leopard">Leopard</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Source *</label>
                <select className="form-control" value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))}>
                  <option value="VERIFIED_SIGHTING">Verified Sighting</option>
                  <option value="AI_PREDICTION">AI Prediction</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary" disabled={creating}>
                {creating ? 'Creating...' : '🔔 Create Alert'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead><tr><th>Village</th><th>Risk Level</th><th>Species</th><th>Source</th><th>Status</th><th>Created</th><th>Expires</th><th></th></tr></thead>
          <tbody>
            {alerts.map(a => (
              <tr key={a.id} style={{ opacity: !a.isActive || new Date(a.expiresAt) < new Date() ? 0.5 : 1 }}>
                <td>{a.villageName}</td>
                <td><span className={`badge badge-${a.riskLevel}`}>{a.riskLevel}</span></td>
                <td>{a.species}</td>
                <td style={{ fontSize: 11 }}>{a.source === 'VERIFIED_SIGHTING' ? '✅ Verified' : '🤖 AI Prediction'}</td>
                <td>{a.isActive && new Date(a.expiresAt) > new Date() ? <span style={{ color: '#15803d', fontSize: 12 }}>🟢 Active</span> : <span style={{ color: 'var(--muted)', fontSize: 12 }}>Inactive</span>}</td>
                <td style={{ fontSize: 11 }}>{formatDate(a.createdAt)}</td>
                <td style={{ fontSize: 11 }}>{formatDate(a.expiresAt)}</td>
                <td>
                  {a.isActive && new Date(a.expiresAt) > new Date() && (
                    <button className="btn btn-danger btn-sm" onClick={() => deactivate(a.id)}>Deactivate</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
