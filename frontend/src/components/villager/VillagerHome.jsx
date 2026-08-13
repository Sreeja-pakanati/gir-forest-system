import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { RISK_COLORS, formatDate, timeSince } from '../../utils/constants';

export default function VillagerHome() {
  const { user } = useAuth();
  const token = localStorage.getItem('gir_token');
  const [alerts, setAlerts] = useState([]);
  const [risk, setRisk] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/alerts', token),
      api.get(`/sightings/risk/${user.village}`, token),
      api.get('/incidents', token),
    ]).then(([a, r, i]) => {
      setAlerts(a.alerts || []);
      setRisk(r.riskAnalysis);
      setIncidents(i.incidents?.slice(0, 3) || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  const riskColor = RISK_COLORS[risk?.riskLevel] || '#22c55e';

  return (
    <div>
      <div className="page-header">
        <h1>👋 Welcome, {user.name}</h1>
        <p>{user.villageName} Community Portal — Wildlife Safety Dashboard</p>
      </div>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {alerts.map(alert => (
            <div key={alert.id} className={`alert-box alert-${alert.riskLevel}`} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <span className={`badge badge-${alert.riskLevel}`}>{alert.riskLevel}</span>
                  <span style={{ marginLeft: 8, fontWeight: 700, fontSize: 13 }}>Wildlife Alert — {alert.villageName}</span>
                </div>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{timeSince(alert.createdAt)}</span>
              </div>
              <p style={{ fontSize: 13, marginBottom: 8 }}>{alert.message}</p>
              <div style={{ fontSize: 11, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span>🦁 {alert.species}</span>
                <span style={{ color: alert.source === 'VERIFIED_SIGHTING' ? '#15803d' : '#92400e' }}>
                  {alert.source === 'VERIFIED_SIGHTING' ? '✅ Verified Sighting' : '⚠️ AI Prediction'}
                </span>
                <span>Expires: {formatDate(alert.expiresAt)}</span>
              </div>
              {alert.disclaimer && <p style={{ fontSize: 11, fontStyle: 'italic', color: 'var(--muted)', marginTop: 6 }}>{alert.disclaimer}</p>}
            </div>
          ))}
        </div>
      )}

      {!alerts.length && (
        <div className="alert-box alert-LOW" style={{ marginBottom: 20 }}>
          <span style={{ fontWeight: 600 }}>✅ No Active Alerts</span>
          <p style={{ fontSize: 13, marginTop: 4 }}>No active wildlife alerts for your area. Stay vigilant and follow standard safety practices.</p>
        </div>
      )}

      {/* Risk Score Card */}
      {risk && (
        <div className="card" style={{ marginBottom: 20, borderLeft: `4px solid ${riskColor}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: 8 }}>Current Wildlife Risk — {risk.villageName}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ fontSize: 40, fontWeight: 800, color: riskColor }}>{risk.riskScore}</div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: riskColor }}>{risk.riskLevel}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Risk Score / 100</div>
                </div>
              </div>
              <div className="risk-bar" style={{ marginTop: 12, width: 200 }}>
                <div className="risk-fill" style={{ width: `${risk.riskScore}%`, background: riskColor }} />
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>Last checked</div>
              <div style={{ fontSize: 12 }}>{timeSince(risk.analyzedAt)}</div>
            </div>
          </div>
          <div className="disclaimer" style={{ marginTop: 12 }}>
            ⚠️ This is an AI risk estimate based on historical patterns. Not a guaranteed prediction. Contact forest officials for latest information.
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
          {[
            { icon: '👁️', label: 'Report Sighting', path: '/villager/report-sighting', color: '#fef3c7' },
            { icon: '🐄', label: 'Report Livestock Loss', path: '/villager/report-loss', color: '#fce7f3' },
            { icon: '⚠️', label: 'View Alerts', path: '/villager/alerts', color: '#fef2f2' },
            { icon: '🛡️', label: 'Safety Guide', path: '/villager/safety', color: '#f0fdf4' },
          ].map(item => (
            <a key={item.label} href={item.path} style={{ background: item.color, borderRadius: 8, padding: '16px 12px', textAlign: 'center', textDecoration: 'none', color: 'var(--text)', border: '1px solid var(--border)', display: 'block', transition: 'transform 0.15s' }}
               onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
               onMouseOut={e => e.currentTarget.style.transform = ''}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{item.label}</div>
            </a>
          ))}
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="card" style={{ background: '#1a3a1a', color: 'white' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#a3d9a3' }}>📞 Emergency Contacts</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[['Forest Helpline','1926'],['Wildlife Rescue','1800-FOREST'],['Police','100'],['Ambulance','108']].map(([l, n]) => (
            <div key={l} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 6, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, opacity: 0.7 }}>{l}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#a3d9a3' }}>{n}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
