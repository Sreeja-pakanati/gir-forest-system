import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { formatDate } from '../../utils/constants';

const STATUS_STEPS = ['SUBMITTED', 'DOCUMENT_VERIFICATION', 'FIELD_VERIFICATION', 'APPROVED'];

export default function MyClaims() {
  const token = localStorage.getItem('gir_token');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/claims', token).then(r => setClaims(r.claims || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>📋 My Compensation Claims</h1>
        <p>Track the status of your livestock loss compensation claims</p>
      </div>
      <div className="disclaimer" style={{ marginBottom: 20 }}>
        ⚠️ Claim approval/rejection is made by authorized forest officials only. AI assists with data processing but does NOT make final decisions.
      </div>

      {claims.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <h3>No Claims Submitted</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>If you have suffered livestock loss, go to "Report Loss" to submit a claim.</p>
        </div>
      ) : claims.map(claim => {
        const stepIdx = STATUS_STEPS.indexOf(claim.status);
        return (
          <div key={claim.id} className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <code style={{ fontSize: 11, background: '#f0fdf4', padding: '2px 8px', borderRadius: 4, color: 'var(--green)' }}>{claim.claimId}</code>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{claim.livestockCount}× {claim.livestockType} — {claim.villageName}</h3>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>Incident: {claim.date} · {claim.species}</p>
              </div>
              <span className={`badge badge-${claim.status}`}>{claim.status.replace(/_/g, ' ')}</span>
            </div>

            {/* Progress Steps */}
            <div style={{ display: 'flex', gap: 0, marginBottom: 16 }}>
              {STATUS_STEPS.map((step, i) => (
                <div key={step} style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: i <= stepIdx ? 'var(--green)' : '#e5e7eb', border: '2px solid white', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: i <= stepIdx ? 'white' : '#9ca3af', position: 'relative', zIndex: 1 }}>
                    {i < stepIdx ? '✓' : i + 1}
                  </div>
                  <div style={{ fontSize: 9, color: i <= stepIdx ? 'var(--green)' : '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.2px', lineHeight: 1.2 }}>{step.replace(/_/g, ' ')}</div>
                  {i < STATUS_STEPS.length - 1 && <div style={{ position: 'absolute', top: 11, left: '50%', width: '100%', height: 2, background: i < stepIdx ? 'var(--green)' : '#e5e7eb', zIndex: 0 }} />}
                </div>
              ))}
            </div>

            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>{claim.description}</div>
            {claim.amount && <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)', marginTop: 8 }}>✅ Approved Amount: ₹{claim.amount.toLocaleString('en-IN')}</p>}
            {claim.notes && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>{claim.notes}</p>}
            <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>Submitted: {formatDate(claim.createdAt)}</p>
          </div>
        );
      })}
    </div>
  );
}
