import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS, formatDate, timeSince } from '../../utils/constants';

export default function OfficialDashboard() {
  const token = localStorage.getItem('gir_token');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/full', token).then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;
  if (!data) return null;

  const { summary, hotspots, speciesStats, trends, riskAnalyses, teams } = data;

  return (
    <div>
      <div className="page-header">
        <h1>📊 Dashboard</h1>
        <p>Gir Forest Human-Wildlife Conflict — Real-time Overview <span style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700 }}>[SYNTHETIC DEMO DATA]</span></p>
      </div>

      {/* Summary Stats */}
      <div className="stat-grid">
        {[
          { label: 'Total Incidents', value: summary.summary.totalIncidents, color: 'var(--green)' },
          { label: 'Open Incidents', value: summary.summary.openIncidents, color: summary.summary.openIncidents > 0 ? '#f97316' : 'var(--green)' },
          { label: 'Critical Incidents', value: summary.summary.criticalIncidents, color: summary.summary.criticalIncidents > 0 ? '#ef4444' : 'var(--green)' },
          { label: 'Active Alerts', value: summary.summary.activeAlerts, color: summary.summary.activeAlerts > 0 ? '#f97316' : 'var(--green)' },
          { label: 'Livestock Lost', value: summary.summary.totalLivestockLost, color: '#6b7280' },
          { label: 'Avg Response (h)', value: summary.summary.avgResolutionTimeHours, color: 'var(--green)' },
          { label: 'Deployed Teams', value: `${summary.summary.deployedTeams}/${teams?.length || 4}`, color: '#8b5cf6' },
          { label: 'Pending Claims', value: summary.summary.pendingCompensationClaims, color: '#f59e0b' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        {/* Risk Analysis Summary */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>🦁 Village Risk Assessment (AI)</h3>
          {riskAnalyses?.slice(0, 5).map(r => (
            <div key={r.villageId} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: RISK_COLORS[r.riskLevel] + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: RISK_COLORS[r.riskLevel] }}>{r.riskScore}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{r.villageName}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.species} · {r.recentSightingsCount} sightings</div>
              </div>
              <span className={`badge badge-${r.riskLevel}`}>{r.riskLevel}</span>
            </div>
          ))}
          <div className="disclaimer" style={{ marginTop: 10 }}>AI risk estimates. Not guaranteed predictions.</div>
        </div>

        {/* Response Teams */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>👥 Response Teams</h3>
          {teams?.map(team => (
            <div key={team.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{team.name}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{team.range} · {team.members} members</div>
                {team.currentIncidentDetails && <div style={{ fontSize: 11, color: '#f97316' }}>On: {team.currentIncidentDetails}</div>}
              </div>
              <span className={`badge badge-${team.status}`}>{team.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Hotspots */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>🔥 Conflict Hotspots</h3>
          {hotspots?.slice(0, 5).map(h => (
            <div key={h.villageId} style={{ display: 'flex', alignItems: 'center', justify: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{h.villageName}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{h.range} · {h.incidents} incidents · {h.livestock} livestock lost</div>
              </div>
              <span className={`badge badge-${h.riskLevel}`}>{h.riskLevel}</span>
            </div>
          ))}
        </div>

        {/* Species Stats */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📊 Species Statistics</h3>
          {speciesStats?.map(s => (
            <div key={s.species} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{s.species === 'Asiatic Lion' ? '🦁' : '🐆'} {s.species}</span>
                <span style={{ fontSize: 13 }}>{s.total} incidents</span>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--muted)' }}>
                <span>Livestock: {s.livestock}</span>
                <span>Resolved: {s.resolved}</span>
                <span>Avg response: {s.avgResponseTime}h</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>📈 Monthly Incident Trend (2026)</h3>
        <div style={{ display: 'flex', align: 'end', gap: 12, height: 100, alignItems: 'flex-end' }}>
          {trends?.map(t => {
            const max = Math.max(...trends.map(x => x.incidents));
            const h = Math.round((t.incidents / max) * 80);
            return (
              <div key={t.month} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: 11, marginBottom: 4, color: 'var(--muted)' }}>{t.incidents}</div>
                <div style={{ height: h, background: 'var(--green)', borderRadius: '4px 4px 0 0', opacity: 0.8 }} />
                <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>{t.month.split(' ')[0]}</div>
              </div>
            );
          })}
        </div>
        <div className="demo-note" style={{ marginTop: 12 }}>[SYNTHETIC DATA] Monthly trends are simulated for demonstration.</div>
      </div>
    </div>
  );
}
