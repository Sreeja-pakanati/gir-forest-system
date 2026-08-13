import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { formatDate } from '../../utils/constants';

export default function ClaimsReview() {
  const token = localStorage.getItem('gir_token');
  const [claims, setClaims] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [form, setForm] = useState({ newStatus: '', amount: '', notes: '' });
  const [filter, setFilter] = useState('');

  const load = () => {
    const q = filter ? `?status=${filter}` : '';
    api.get(`/claims${q}`, token).then(r => setClaims(r.claims || [])).finally(() => setLoading(false));
  };
  useEffect(load, [filter]);

  async function updateClaim(e) {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await api.patch(`/claims/${selected.id}/status`, form, token);
      setSelected(res.claim);
      load();
    } catch (err) { alert(err.message); } finally { setUpdating(false); }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>📋 Compensation Claims Review</h1>
        <p>Review and process livestock loss compensation claims</p>
      </div>
      <div className="card" style={{ marginBottom: 16, background: '#fef9c3', border: '1px solid #fde68a' }}>
        <p style={{ fontSize: 13 }}>⚠️ <strong>AI assists with data extraction only.</strong> Claim approval or rejection requires an authorized forest official. Decisions must comply with Gujarat Forest Department compensation policy.</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['', 'SUBMITTED', 'DOCUMENT_VERIFICATION', 'FIELD_VERIFICATION', 'APPROVED', 'REJECTED'].map(s => (
          <button key={s} className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 400px' : '1fr', gap: 16 }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead><tr><th>Claim ID</th><th>Village</th><th>Claimant</th><th>Livestock</th><th>Value</th><th>Status</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {claims.map(c => (
                <tr key={c.id} style={{ cursor: 'pointer', background: selected?.id === c.id ? 'var(--green-light)' : '' }} onClick={() => { setSelected(c); setForm({ newStatus: '', amount: '', notes: '' }); }}>
                  <td><code style={{ fontSize: 11 }}>{c.claimId}</code></td>
                  <td>{c.villageName}</td>
                  <td>{c.reporterName}</td>
                  <td style={{ fontSize: 12 }}>{c.livestockCount}× {c.livestockType}</td>
                  <td style={{ fontSize: 12 }}>₹{c.estimatedValue?.toLocaleString('en-IN') || '—'}</td>
                  <td><span className={`badge badge-${c.status}`}>{c.status.replace(/_/g, ' ')}</span></td>
                  <td style={{ fontSize: 11 }}>{c.date}</td>
                  <td><button className="btn btn-secondary btn-sm">Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selected && (
          <div className="card" style={{ alignSelf: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <code style={{ fontSize: 12, color: 'var(--green)' }}>{selected.claimId}</code>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{selected.reporterName}</h3>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>{selected.villageName}</p>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--muted)' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14, fontSize: 12 }}>
              {[['Livestock', `${selected.livestockCount}× ${selected.livestockType}`],
                ['Species', selected.species],
                ['Date', selected.date],
                ['Est. Value', `₹${selected.estimatedValue?.toLocaleString('en-IN') || '—'}`],
                ['Photos', selected.hasPhotos ? '✅ Yes' : '❌ No'],
                ['Status', selected.status]].map(([l, v]) => (
                <div key={l}><span style={{ color: 'var(--muted)' }}>{l}:</span> <strong>{v}</strong></div>
              ))}
            </div>

            <p style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>{selected.description}</p>
            {selected.aiNote && <div className="disclaimer" style={{ marginBottom: 14 }}>{selected.aiNote}</div>}

            {!['APPROVED','REJECTED','DISBURSED'].includes(selected.status) && (
              <form onSubmit={updateClaim} style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Process Claim</h4>
                <div className="form-group">
                  <label className="form-label">Update Status *</label>
                  <select className="form-control" value={form.newStatus} onChange={e => setForm(p => ({ ...p, newStatus: e.target.value }))} required>
                    <option value="">Select action...</option>
                    <option value="DOCUMENT_VERIFICATION">Request Document Verification</option>
                    <option value="FIELD_VERIFICATION">Schedule Field Verification</option>
                    <option value="APPROVED">Approve Claim</option>
                    <option value="REJECTED">Reject Claim</option>
                  </select>
                </div>
                {form.newStatus === 'APPROVED' && (
                  <div className="form-group">
                    <label className="form-label">Approved Amount (₹) *</label>
                    <input className="form-control" type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} placeholder="Enter approved amount" required />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Official Notes</label>
                  <textarea className="form-control" rows={3} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Add notes for villager and record..." />
                </div>
                <button type="submit" className={`btn ${form.newStatus === 'REJECTED' ? 'btn-danger' : 'btn-primary'}`} disabled={updating}>
                  {updating ? 'Processing...' : `Submit Decision`}
                </button>
              </form>
            )}

            {['APPROVED','REJECTED'].includes(selected.status) && (
              <div style={{ marginTop: 14, padding: 12, background: selected.status === 'APPROVED' ? '#f0fdf4' : '#fef2f2', borderRadius: 8 }}>
                <strong>{selected.status === 'APPROVED' ? '✅ Approved' : '❌ Rejected'}</strong>
                {selected.amount && <p style={{ fontSize: 13, marginTop: 4 }}>Amount: ₹{selected.amount?.toLocaleString('en-IN')}</p>}
                <p style={{ fontSize: 12, marginTop: 4, color: 'var(--muted)' }}>{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
