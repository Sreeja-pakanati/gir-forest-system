import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS, formatDate } from '../../utils/constants';

export default function VillagerAlerts() {
  const token = localStorage.getItem('gir_token');
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/alerts', token).then(r => setAlerts(r.alerts || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>⚠️ Wildlife Alerts</h1>
        <p>Active warnings and safety notices for your area</p>
      </div>

      {alerts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <h3 style={{ color: 'var(--green)' }}>No Active Alerts</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>No active wildlife alerts for your area at this time. Stay vigilant.</p>
        </div>
      ) : alerts.map(alert => (
        <div key={alert.id} className="card" style={{ marginBottom: 16, borderLeft: `4px solid ${RISK_COLORS[alert.riskLevel]}` }}>
          <div style={{ display: 'flex', justify: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span className={`badge badge-${alert.riskLevel}`}>{alert.riskLevel} RISK</span>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{formatDate(alert.createdAt)}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                {alert.riskLevel === 'CRITICAL' ? '🚨' : alert.riskLevel === 'HIGH' ? '⚠️' : 'ℹ️'} Wildlife Alert — {alert.villageName}
              </h3>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                <span>🦁 {alert.species}</span>
                <span style={{ marginLeft: 12 }}>Source: {alert.source === 'VERIFIED_SIGHTING' ? '✅ Verified Report' : '🤖 AI Prediction'}</span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 12 }}>{alert.message}</p>
            </div>
          </div>

          {/* Safety Instructions */}
          {alert.safetyInstructions && (
            <div style={{ background: '#f7faf7', borderRadius: 8, padding: 14 }}>
              <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3px', color: 'var(--green)', marginBottom: 10 }}>Safety Instructions</h4>
              <ul className="safety-list">
                {alert.safetyInstructions.map((inst, i) => <li key={i}>{inst}</li>)}
              </ul>
            </div>
          )}

          {alert.disclaimer && (
            <div className="disclaimer" style={{ marginTop: 12 }}>{alert.disclaimer}</div>
          )}

          <div style={{ marginTop: 12, fontSize: 11, color: 'var(--muted)' }}>
            Expires: {formatDate(alert.expiresAt)} · Risk Score: {alert.riskScore}/100
          </div>
        </div>
      ))}

      <div className="card" style={{ background: '#f7faf7' }}>
        <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>
          🚫 Do NOT approach, chase, or confront wildlife. Contact forest officials: <strong>1926</strong>
        </p>
      </div>
    </div>
  );
}
