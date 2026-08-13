import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS, STATUS_COLORS, formatDate, timeSince } from '../../utils/constants';

export default function IncidentManagement() {
  const token = localStorage.getItem('gir_token');
  const [incidents, setIncidents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [filters, setFilters] = useState({ status: '', species: '', riskLevel: '' });
  const [note, setNote] = useState('');
  const [teamId, setTeamId] = useState('');

  const STATUSES = ['REPORTED', 'VERIFYING', 'TEAM_ASSIGNED', 'RESPONDING', 'RESOLVED'];

  const load = () => {
    const params = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)));
    Promise.all([
      api.get(`/incidents?${params}`, token),
      api.get('/incidents/teams/status', token),
    ]).then(([inc, t]) => {
      setIncidents(inc.incidents || []);
      setTeams(t.teams || []);
    }).finally(() => setLoading(false));
  };

  useEffect(load, [filters]);

  async function updateStatus(incidentId, newStatus) {
    setUpdating(true);
    try {
      const res = await api.patch(`/incidents/${incidentId}/status`, { newStatus, note, teamId: teamId || undefined }, token);
      setSelected(res.incident);
      load();
    } catch (err) { alert(err.message); } finally { setUpdating(false); }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>🚨 Incident Management</h1>
        <p>View, verify, and coordinate response to wildlife conflict incidents</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[['status', ['','REPORTED','VERIFYING','TEAM_ASSIGNED','RESPONDING','RESOLVED']],
            ['species', ['','Asiatic Lion','Leopard']],
            ['riskLevel', ['','LOW','MEDIUM','HIGH','CRITICAL']]].map(([key, opts]) => (
            <select key={key} className="form-control" style={{ width: 160 }} value={filters[key]} onChange={e => setFilters(p => ({ ...p, [key]: e.target.value }))}>
              {opts.map(o => <option key={o} value={o}>{o || `All ${key}`}</option>)}
            </select>
          ))}
          <button className="btn btn-secondary" onClick={load}>↻ Refresh</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 420px' : '1fr', gap: 16 }}>
        {/* Incident List */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead><tr><th>Incident ID</th><th>Type</th><th>Village</th><th>Species</th><th>Risk</th><th>Status</th><th>Time</th><th></th></tr></thead>
            <tbody>
              {incidents.map(inc => (
                <tr key={inc.id} style={{ cursor: 'pointer', background: selected?.id === inc.id ? 'var(--green-light)' : '' }} onClick={() => setSelected(inc)}>
                  <td><code style={{ fontSize: 12 }}>{inc.incidentId}</code></td>
                  <td style={{ fontSize: 12 }}>{inc.type.replace('_', ' ')}</td>
                  <td>{inc.villageName}</td>
                  <td>{inc.species === 'Asiatic Lion' ? '🦁' : '🐆'} {inc.species}</td>
                  <td><span className={`badge badge-${inc.riskLevel}`}>{inc.riskLevel}</span></td>
                  <td><span className={`badge badge-${inc.status}`}>{inc.status}</span></td>
                  <td style={{ fontSize: 11, color: 'var(--muted)' }}>{timeSince(inc.createdAt)}</td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => setSelected(inc)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Incident Detail Panel */}
        {selected && (
          <div className="card" style={{ position: 'sticky', top: 0, alignSelf: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <code style={{ fontSize: 12, color: 'var(--green)' }}>{selected.incidentId}</code>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{selected.type.replace(/_/g, ' ')}</h3>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--muted)' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14, fontSize: 12 }}>
              <div><span style={{ color: 'var(--muted)' }}>Village:</span> <strong>{selected.villageName}</strong></div>
              <div><span style={{ color: 'var(--muted)' }}>Species:</span> <strong>{selected.species}</strong></div>
              <div><span style={{ color: 'var(--muted)' }}>Risk Score:</span> <strong style={{ color: RISK_COLORS[selected.riskLevel] }}>{selected.riskScore}/100</strong></div>
              <div><span style={{ color: 'var(--muted)' }}>Status:</span> <span className={`badge badge-${selected.status}`}>{selected.status}</span></div>
              <div><span style={{ color: 'var(--muted)' }}>Livestock lost:</span> <strong>{selected.livestockLost}</strong></div>
              <div><span style={{ color: 'var(--muted)' }}>Human injury:</span> <strong>{selected.humanInjury ? 'YES' : 'No'}</strong></div>
            </div>

            <p style={{ fontSize: 13, marginBottom: 12, lineHeight: 1.6 }}>{selected.description}</p>

            {selected.aiRecommendation && (
              <div className="granite-box" style={{ marginBottom: 14 }}>
                <div className="granite-label">IBM Granite AI Recommendation</div>
                {selected.aiRecommendation}
                <div style={{ fontSize: 10, marginTop: 6, color: '#6366f1', fontStyle: 'italic' }}>⚠️ Advisory only. Final decision by authorized official.</div>
              </div>
            )}

            {/* Status Update */}
            {selected.status !== 'RESOLVED' && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Update Status</h4>
                <div className="form-group">
                  <label className="form-label">Note (optional)</label>
                  <input className="form-control" value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note..." />
                </div>
                {['VERIFYING', 'TEAM_ASSIGNED'].includes(selected.status) || selected.status === 'REPORTED' ? (
                  <div className="form-group">
                    <label className="form-label">Assign Team</label>
                    <select className="form-control" value={teamId} onChange={e => setTeamId(e.target.value)}>
                      <option value="">-- Select Team --</option>
                      {teams.filter(t => t.status === 'AVAILABLE').map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.range})</option>
                      ))}
                    </select>
                  </div>
                ) : null}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STATUSES.filter(s => s !== selected.status && STATUSES.indexOf(s) > STATUSES.indexOf(selected.status)).map(s => (
                    <button key={s} className="btn btn-primary btn-sm" disabled={updating} onClick={() => updateStatus(selected.id, s)}>
                      → {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Timeline</h4>
              <div className="timeline">
                {selected.timeline?.map((t, i) => (
                  <div key={i} className="timeline-item">
                    <div className="tl-time">{formatDate(t.timestamp)}</div>
                    <div className="tl-label">{t.status}</div>
                    {t.note && <div className="tl-note">{t.note}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
