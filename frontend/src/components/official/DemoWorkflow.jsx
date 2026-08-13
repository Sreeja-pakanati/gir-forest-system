import React, { useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS } from '../../utils/constants';

const STEP_LABELS = {
  1: 'Wildlife Sighting Reported',
  2: 'Risk Analysis (Wildlife Movement Agent)',
  3: 'Alert Generated (Alert Agent)',
  4: 'Incident Created (Response Agent)',
  5: 'Incident Verified (Forest Official)',
  6: 'Response Team Assigned',
  7: 'Active Response',
  8: 'Incident Resolved',
  9: 'Compensation Claim Submitted',
  10: 'Dashboard Updated',
};

export default function DemoWorkflow() {
  const token = localStorage.getItem('gir_token');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [config, setConfig] = useState({ villageId: 'v1', species: 'Asiatic Lion' });

  async function runWorkflow() {
    setRunning(true); setError(''); setResult(null);
    try {
      const res = await api.post('/demo/run-workflow', config, token);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  }

  const villages = [
    { id: 'v1', name: 'Sasan Gir' }, { id: 'v2', name: 'Babariya' },
    { id: 'v3', name: 'Kankai' }, { id: 'v4', name: 'Mitiyala' },
    { id: 'v7', name: 'Talala' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>▶️ End-to-End Demo Workflow</h1>
        <p>Demonstrates the complete agentic AI pipeline from sighting to dashboard</p>
      </div>

      <div className="card" style={{ marginBottom: 20, background: '#f0f4ff', border: '1px solid #c7d2fe' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#4338ca' }}>🤖 Agentic Workflow Architecture</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexWrap: 'wrap', rowGap: 8 }}>
          {['Sighting Reported', 'Wildlife Movement Agent', 'Village Alert Agent', 'Response Coordination Agent', 'Incident Resolved', 'Compensation Agent', 'Dashboard Agent'].map((s, i, arr) => (
            <React.Fragment key={s}>
              <div style={{ background: '#e0e7ff', borderRadius: 6, padding: '6px 12px', fontSize: 12, fontWeight: 600, color: '#3730a3', border: '1px solid #c7d2fe', whiteSpace: 'nowrap' }}>{s}</div>
              {i < arr.length - 1 && <div style={{ color: '#6366f1', padding: '0 6px', fontSize: 16 }}>→</div>}
            </React.Fragment>
          ))}
        </div>
        <p style={{ fontSize: 12, color: '#6366f1', marginTop: 10 }}>All agents share a single incident ID and communicate via structured data. IBM Granite LLM provides natural-language explanations at each step.</p>
      </div>

      {/* Config */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Demo Configuration</h3>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Village</label>
            <select className="form-control" style={{ width: 180 }} value={config.villageId} onChange={e => setConfig(p => ({ ...p, villageId: e.target.value }))}>
              {villages.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Species</label>
            <select className="form-control" style={{ width: 160 }} value={config.species} onChange={e => setConfig(p => ({ ...p, species: e.target.value }))}>
              <option value="Asiatic Lion">🦁 Asiatic Lion</option>
              <option value="Leopard">🐆 Leopard</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={runWorkflow} disabled={running} style={{ marginBottom: 0, padding: '8px 24px' }}>
            {running ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="spinner" style={{ width: 16, height: 16 }} /> Running Workflow...</span>
            ) : '▶️ Run Demo Workflow'}
          </button>
        </div>
        <div className="demo-note" style={{ marginTop: 12 }}>[SYNTHETIC DATA] This workflow creates simulated incidents and data for demonstration purposes only.</div>
      </div>

      {error && <div className="card" style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', marginBottom: 20 }}>Error: {error}</div>}

      {result && (
        <div>
          <div className="card" style={{ marginBottom: 16, background: '#f0fdf4', border: '1px solid #86efac' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#15803d', marginBottom: 12 }}>✅ Workflow Completed Successfully</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
              {[
                ['Risk Score', `${result.summary?.riskScore}/100`],
                ['Risk Level', result.summary?.riskLevel],
                ['Incident ID', result.summary?.incidentId],
                ['Claim ID', result.summary?.claimId],
                ['Final Status', result.summary?.finalStatus],
              ].map(([l, v]) => (
                <div key={l} style={{ background: 'white', borderRadius: 6, padding: '10px 14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{l}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)', marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Workflow Steps</h3>
            <div className="timeline">
              {result.steps?.map(step => (
                <div key={step.step} className="timeline-item">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: step.status === 'DONE' ? '#22c55e' : step.status === 'FAILED' ? '#ef4444' : '#f59e0b', color: 'white', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: -22 }}>
                      {step.status === 'DONE' ? '✓' : step.status === 'FAILED' ? '✗' : '…'}
                    </div>
                    <div style={{ flex: 1, paddingBottom: 16 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Step {step.step}: {step.name}</div>
                      {step.data && (
                        <div style={{ background: '#f7faf7', borderRadius: 6, padding: '8px 10px', fontSize: 12 }}>
                          {Object.entries(step.data).filter(([k]) => k !== 'explanation').map(([k, v]) => (
                            <div key={k}><span style={{ color: 'var(--muted)' }}>{k}:</span> <strong>{String(v).substring(0, 100)}</strong></div>
                          ))}
                          {step.data.explanation && (
                            <div className="granite-box" style={{ marginTop: 8 }}>
                              <div className="granite-label">IBM Granite AI</div>
                              {step.data.explanation}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
