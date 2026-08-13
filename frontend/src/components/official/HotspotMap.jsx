import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { RISK_COLORS } from '../../utils/constants';

export default function HotspotMap() {
  const token = localStorage.getItem('gir_token');
  const [hotspots, setHotspots] = useState([]);
  const [villages, setVillages] = useState([]);
  const [riskAll, setRiskAll] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/hotspots', token),
      api.get('/dashboard/villages', token),
      api.get('/sightings/risk-all', token),
    ]).then(([h, v, r]) => {
      setHotspots(h.hotspots || []);
      setVillages(v.villages || []);
      setRiskAll(r.riskAnalyses || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  // Compute bounding box for visualization
  const allLats = villages.map(v => v.lat);
  const allLngs = villages.map(v => v.lng);
  const minLat = Math.min(...allLats), maxLat = Math.max(...allLats);
  const minLng = Math.min(...allLngs), maxLng = Math.max(...allLngs);
  const mapW = 600, mapH = 360;

  function toPixel(lat, lng) {
    const x = ((lng - minLng) / (maxLng - minLng)) * (mapW - 60) + 30;
    const y = mapH - ((lat - minLat) / (maxLat - minLat)) * (mapH - 60) - 30;
    return { x, y };
  }

  return (
    <div>
      <div className="page-header">
        <h1>🗺️ Conflict Hotspot Map</h1>
        <p>Geographic visualization of wildlife conflict zones and risk levels</p>
      </div>
      <div className="demo-note" style={{ marginBottom: 16 }}>
        [SYNTHETIC DEMO DATA] Approximate village locations based on real Gir Forest geography. Exact wildlife GPS coordinates are not shown for safety reasons.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* SVG Map */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Village Risk Map — Gir Forest Region</h3>
          <svg width="100%" viewBox={`0 0 ${mapW} ${mapH}`} style={{ background: '#e8f5e8', borderRadius: 8, border: '2px solid var(--border)' }}>
            {/* Forest area background */}
            <rect x="20" y="20" width={mapW - 40} height={mapH - 40} rx="8" fill="#c8e6c8" opacity="0.5" />
            <text x={mapW / 2} y={mapH / 2} textAnchor="middle" fill="#4a8a4a" fontSize="24" opacity="0.3" fontWeight="bold">GIR FOREST</text>

            {/* Village dots */}
            {villages.map(v => {
              const { x, y } = toPixel(v.lat, v.lng);
              const risk = riskAll.find(r => r.villageId === v.id);
              const color = risk ? RISK_COLORS[risk.riskLevel] : '#6b7280';
              const isHotspot = hotspots.find(h => h.villageId === v.id);
              return (
                <g key={v.id} style={{ cursor: 'pointer' }} onClick={() => setSelected({ village: v, risk, hotspot: isHotspot })}>
                  {isHotspot && <circle cx={x} cy={y} r={18 + (isHotspot.incidents * 2)} fill={color} opacity={0.15} />}
                  <circle cx={x} cy={y} r={10} fill={color} stroke="white" strokeWidth={2.5} />
                  <text x={x} y={y + 3} textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">{risk?.riskScore || '?'}</text>
                  <text x={x} y={y + 22} textAnchor="middle" fill="#1a3a1a" fontSize="10" fontWeight="600">{v.name}</text>
                </g>
              );
            })}

            {/* Legend */}
            {[['CRITICAL', '#ef4444'], ['HIGH', '#f97316'], ['MEDIUM', '#f59e0b'], ['LOW', '#22c55e']].map(([l, c], i) => (
              <g key={l} transform={`translate(${mapW - 90}, ${30 + i * 20})`}>
                <circle cx={8} cy={8} r={7} fill={c} />
                <text x={20} y={13} fontSize="10" fill="#1a3a1a">{l}</text>
              </g>
            ))}
            <text x={mapW - 90} y={20} fontSize="10" fill="#6b7c6b" fontWeight="bold">Risk Level</text>
          </svg>
          <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8, textAlign: 'center' }}>
            Circle size = incident frequency · Score = AI risk score · Click village for details
          </p>
        </div>

        {/* Detail panel */}
        <div>
          {selected ? (
            <div className="card" style={{ marginBottom: 12, borderLeft: `4px solid ${RISK_COLORS[selected.risk?.riskLevel || 'LOW']}` }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>{selected.village.name}</h3>
              <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div><span style={{ color: 'var(--muted)' }}>Range:</span> {selected.village.range}</div>
                <div><span style={{ color: 'var(--muted)' }}>Population:</span> {selected.village.population}</div>
                <div><span style={{ color: 'var(--muted)' }}>Livestock:</span> {selected.village.livestockCount}</div>
                {selected.risk && <>
                  <div><span style={{ color: 'var(--muted)' }}>Risk Score:</span> <strong style={{ color: RISK_COLORS[selected.risk.riskLevel] }}>{selected.risk.riskScore}/100 ({selected.risk.riskLevel})</strong></div>
                  <div><span style={{ color: 'var(--muted)' }}>Recent Sightings:</span> {selected.risk.recentSightingsCount}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Nearest Sighting:</span> {selected.risk.nearestSightingKm}km</div>
                </>}
                {selected.hotspot && <>
                  <div><span style={{ color: 'var(--muted)' }}>Total Incidents:</span> <strong>{selected.hotspot.incidents}</strong></div>
                  <div><span style={{ color: 'var(--muted)' }}>Livestock Lost:</span> {selected.hotspot.livestock}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Critical Incidents:</span> {selected.hotspot.criticalCount}</div>
                </>}
              </div>
              {selected.risk?.graniteExplanation && (
                <div className="granite-box" style={{ marginTop: 12 }}>
                  <div className="granite-label">IBM Granite Risk Assessment</div>
                  {selected.risk.graniteExplanation}
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 30, background: '#f7faf7' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>👆</div>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>Click a village on the map to see risk details</p>
            </div>
          )}

          {/* Hotspot ranking */}
          <div className="card">
            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>🔥 Hotspot Ranking</h4>
            {hotspots.slice(0, 6).map((h, i) => (
              <div key={h.villageId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onClick={() => { const v = villages.find(x => x.id === h.villageId); if (v) setSelected({ village: v, risk: riskAll.find(r => r.villageId === h.villageId), hotspot: h }); }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', background: RISK_COLORS[h.riskLevel], color: 'white', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{h.villageName}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{h.incidents} incidents · {h.range}</div>
                </div>
                <span className={`badge badge-${h.riskLevel}`}>{h.riskLevel}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
