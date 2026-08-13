import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function ReportSighting() {
  const { user } = useAuth();
  const token = localStorage.getItem('gir_token');
  const [form, setForm] = useState({ species: '', notes: '', nearestVillageId: user.village || '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await api.post('/sightings', form, token);
      setResult(res);
      setForm(p => ({ ...p, notes: '', species: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>👁️ Report Wildlife Sighting</h1>
        <p>If you see a lion or leopard near your village, report it here immediately</p>
      </div>

      <div className="card" style={{ marginBottom: 16, background: '#fef2f2', border: '1px solid #fca5a5' }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>⚠️ Safety First</h4>
        <ul style={{ fontSize: 12, color: '#7f1d1d', paddingLeft: 20 }}>
          <li>Do NOT approach or follow the animal</li>
          <li>Move to a safe location before reporting</li>
          <li>Keep other villagers informed</li>
          <li>Contact forest officials directly: <strong>1926</strong></li>
        </ul>
      </div>

      {result && (
        <div className="card" style={{ marginBottom: 16, background: '#f0fdf4', border: '1px solid #86efac' }}>
          <h4 style={{ color: '#15803d', marginBottom: 8 }}>✅ Sighting Reported</h4>
          <p style={{ fontSize: 13 }}>Thank you. Forest officials have been notified.</p>
          {result.riskAnalysis && (
            <p style={{ fontSize: 12, marginTop: 8, color: 'var(--muted)' }}>
              Risk assessment: <strong style={{ color: result.riskAnalysis.riskLevel === 'CRITICAL' ? '#dc2626' : 'var(--green)' }}>{result.riskAnalysis.riskLevel}</strong> ({result.riskAnalysis.riskScore}/100)
            </p>
          )}
          {result.alertCreated && <p style={{ fontSize: 12, marginTop: 4, color: '#dc2626' }}>⚠️ A wildlife alert has been issued for your area.</p>}
        </div>
      )}

      {error && <div className="card" style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Sighting Report Form</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Animal Species *</label>
            <select className="form-control" value={form.species} onChange={e => set('species', e.target.value)} required>
              <option value="">Select species...</option>
              <option value="Asiatic Lion">🦁 Asiatic Lion</option>
              <option value="Leopard">🐆 Leopard</option>
              <option value="Unknown">❓ Not sure / Unknown</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Your Village *</label>
            <select className="form-control" value={form.nearestVillageId} onChange={e => set('nearestVillageId', e.target.value)} required>
              <option value={user.village}>{user.villageName} (your village)</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description (what you saw, where, how many)</label>
            <textarea className="form-control" rows={4} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Describe the sighting — location in village, number of animals, what the animal was doing..." />
          </div>
          <div className="disclaimer" style={{ marginBottom: 16 }}>
            ℹ️ Your report will be sent to forest officials. GPS coordinates are approximate. Do not share exact wildlife locations publicly.
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading || !form.species}>
            {loading ? 'Submitting...' : '📤 Submit Sighting Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
