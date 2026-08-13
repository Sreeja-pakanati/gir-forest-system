import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS, formatDate } from '../../utils/constants';

export default function SightingsPanel() {
  const token = localStorage.getItem('gir_token');
  const [sightings, setSightings] = useState([]);
  const [riskAll, setRiskAll] = useState([]);
  const [activeTab, setActiveTab] = useState('sightings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/sightings', token),
      api.get('/sightings/risk-all', token),
    ]).then(([s, r]) => {
      setSightings(s.sightings || []);
      setRiskAll(r.riskAnalyses || []);
    }).finally(() => setLoading(false));
  }, []);

  async function verifySighting(id) {
    await api.patch(`/sightings/${id}/verify`, {}, token);
    setSightings(prev => prev.map(s => s.id === id ? { ...s, verified: true } : s));
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>🦁 Sightings & Risk Analysis</h1>
        <p>Wildlife sightings and AI-powered risk predictions for all villages</p>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'sightings' ? 'active' : ''}`} onClick={() => setActiveTab('sightings')}>Wildlife Sightings ({sightings.length})</button>
        <button className={`tab ${activeTab === 'risk' ? 'active' : ''}`} onClick={() => setActiveTab('risk')}>Risk Analysis ({riskAll.length})</button>
      </div>

      {activeTab === 'sightings' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead><tr><th>Time</th><th>Species</th><th>Nearest Village</th><th>Distance</th><th>Source</th><th>Verified</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {sightings.map(s => (
                <tr key={s.id}>
                  <td style={{ fontSize: 11 }}>{formatDate(s.timestamp)}</td>
                  <td>{s.species === 'Asiatic Lion' ? '🦁' : '🐆'} {s.species}</td>
                  <td>{s.nearestVillageId}</td>
                  <td>{s.distanceKm?.toFixed(1)} km</td>
                  <td style={{ fontSize: 11 }}>{s.source?.replace('_', ' ')}</td>
                  <td>
                    {s.verified
                      ? <span style={{ color: '#15803d', fontSize: 12 }}>✅ Verified</span>
                      : <span style={{ color: '#b45309', fontSize: 12 }}>⏳ Pending</span>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--muted)', maxWidth: 160 }}>{s.notes || '—'}</td>
                  <td>
                    {!s.verified && (
                      <button className="btn btn-primary btn-sm" onClick={() => verifySighting(s.id)}>Verify</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'risk' && (
        <div>
          <div className="disclaimer" style={{ marginBottom: 16 }}>
            ⚠️ Risk scores are AI-generated estimates based on synthetic demo data. They are NOT guaranteed predictions of wildlife movement.
          </div>
          {riskAll.map(r => (
            <div key={r.villageId} className="card" style={{ marginBottom: 14, borderLeft: `4px solid ${RISK_COLORS[r.riskLevel]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <div style={{ fontSize: 32, fontWeight: 800, color: RISK_COLORS[r.riskLevel] }}>{r.riskScore}</div>
                    <div>
                      <span className={`badge badge-${r.riskLevel}`}>{r.riskLevel}</span>
                      <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{r.villageName}</h3>
                    </div>
                  </div>
                  <div className="risk-bar" style={{ width: 200, marginBottom: 12 }}>
                    <div className="risk-fill" style={{ width: `${r.riskScore}%`, background: RISK_COLORS[r.riskLevel] }} />
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--muted)' }}>
                  <div>🦁 {r.species}</div>
                  <div>{r.recentSightingsCount} sightings (48h)</div>
                  <div>{r.nearestSightingKm}km nearest</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                {r.factors?.map((f, i) => (
                  <span key={i} style={{ background: '#f0f4f0', border: '1px solid var(--border)', borderRadius: 99, padding: '2px 10px', fontSize: 11 }}>
                    +{f.weight} {f.factor}
                  </span>
                ))}
              </div>

              {r.graniteExplanation && (
                <div className="granite-box">
                  <div className="granite-label">IBM Granite AI Analysis</div>
                  {r.graniteExplanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
