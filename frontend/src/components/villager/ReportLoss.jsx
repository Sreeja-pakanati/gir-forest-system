import React, { useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function ReportLoss() {
  const { user } = useAuth();
  const token = localStorage.getItem('gir_token');
  const [form, setForm] = useState({
    livestockType: '', livestockCount: 1, estimatedValue: '',
    date: new Date().toISOString().split('T')[0],
    description: '', species: '', hasPhotos: false,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [aiText, setAiText] = useState('');
  const [extracting, setExtracting] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  async function handleExtract() {
    setExtracting(true);
    try {
      const res = await api.post('/claims/extract', { text: aiText }, token);
      if (res.extracted && !res.extracted.extracted === false) {
        const e = res.extracted;
        setForm(p => ({
          ...p,
          livestockType: e.livestockType || p.livestockType,
          livestockCount: e.livestockCount || p.livestockCount,
          estimatedValue: e.estimatedValue || p.estimatedValue,
          date: e.date || p.date,
          description: e.description || p.description,
          species: e.species || p.species,
        }));
      }
    } catch (err) { console.error(err); } finally { setExtracting(false); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await api.post('/claims', form, token);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>🐄 Report Livestock Loss</h1>
        <p>Submit a compensation claim for livestock lost to wildlife</p>
      </div>

      {result && (
        <div className="card" style={{ marginBottom: 16, background: '#f0fdf4', border: '1px solid #86efac' }}>
          <h4 style={{ color: '#15803d', marginBottom: 8 }}>✅ Claim Submitted</h4>
          <p style={{ fontSize: 13, fontWeight: 700 }}>Claim ID: {result.claim?.claimId}</p>
          <p style={{ fontSize: 12, marginTop: 6 }}>{result.claim?.villagerGuidance}</p>
          <p style={{ fontSize: 11, marginTop: 8, color: 'var(--muted)' }}>Track your claim in "My Claims" section.</p>
        </div>
      )}

      {error && <div className="card" style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', marginBottom: 16 }}>{error}</div>}

      {/* AI-Assisted Entry */}
      <div className="card" style={{ marginBottom: 16, background: '#f0f4ff', border: '1px solid #c7d2fe' }}>
        <div className="granite-label">🤖 IBM Granite AI — Assisted Entry</div>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>Describe what happened in your own words. AI will extract the claim details for you.</p>
        <textarea className="form-control" rows={3} value={aiText} onChange={e => setAiText(e.target.value)} placeholder="e.g. Yesterday night a lion killed my 2 goats near the eastern boundary fence. I am from Sasan Gir village..." style={{ marginBottom: 8 }} />
        <button className="btn btn-secondary btn-sm" onClick={handleExtract} disabled={extracting || !aiText}>
          {extracting ? 'Extracting...' : '✨ Extract Details with AI'}
        </button>
        <p style={{ fontSize: 11, color: '#6366f1', marginTop: 6 }}>AI extraction may contain errors. Always verify the filled form before submitting.</p>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Claim Form</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Livestock Type *</label>
              <select className="form-control" value={form.livestockType} onChange={e => set('livestockType', e.target.value)} required>
                <option value="">Select type...</option>
                {['Cow', 'Buffalo', 'Goat', 'Sheep', 'Bull', 'Buffalo Calf', 'Bullock', 'Other'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Number of Animals *</label>
              <input className="form-control" type="number" min={1} value={form.livestockCount} onChange={e => set('livestockCount', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Wildlife Species *</label>
              <select className="form-control" value={form.species} onChange={e => set('species', e.target.value)} required>
                <option value="">Select...</option>
                <option value="Asiatic Lion">🦁 Asiatic Lion</option>
                <option value="Leopard">🐆 Leopard</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Incident Date *</label>
              <input className="form-control" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Estimated Value (₹)</label>
              <input className="form-control" type="number" value={form.estimatedValue} onChange={e => set('estimatedValue', e.target.value)} placeholder="e.g. 5000" />
            </div>
            <div className="form-group">
              <label className="form-label">Photos/Evidence Available?</label>
              <select className="form-control" value={form.hasPhotos} onChange={e => set('hasPhotos', e.target.value === 'true')}>
                <option value="false">No</option>
                <option value="true">Yes, I have photos</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description of Incident *</label>
            <textarea className="form-control" rows={4} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe what happened, approximate time, location in village..." required />
          </div>
          <div className="disclaimer" style={{ marginBottom: 16 }}>
            ⚠️ AI will NOT automatically approve or reject this claim. A qualified forest official will review and make the final decision. Submitting false claims is an offence.
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : '📤 Submit Compensation Claim'}
          </button>
        </form>
      </div>
    </div>
  );
}
