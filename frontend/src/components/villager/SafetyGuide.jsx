import React from 'react';

const GUIDE = [
  {
    title: '🚫 What NOT To Do',
    color: '#fef2f2',
    border: '#ef4444',
    items: [
      'NEVER approach, chase, or follow a wild animal',
      'NEVER attempt to trap, harm, or scare away wildlife',
      'NEVER photograph lions/leopards at close range',
      'NEVER try to rescue an injured animal yourself — call officials',
      'NEVER feed wildlife or leave food near the forest boundary',
      'NEVER travel alone near the forest after dark',
    ]
  },
  {
    title: '✅ Do This When You See Wildlife',
    color: '#f0fdf4',
    border: '#22c55e',
    items: [
      'Stay calm — do not run or make sudden movements',
      'Back away slowly while facing the animal',
      'Make yourself look large (raise arms) if approached',
      'Move to safety inside a building or vehicle',
      'Call Forest Department Helpline: 1926 immediately',
      'Alert your neighbors without causing panic',
    ]
  },
  {
    title: '🐄 Protect Your Livestock',
    color: '#fffbeb',
    border: '#f59e0b',
    items: [
      'Keep all livestock in secure, closed sheds overnight',
      'Repair and maintain strong fences around animal pens',
      'Use bright lighting around livestock enclosures at night',
      'Do not leave livestock unattended near forest boundaries',
      'Count your animals at dawn and dusk every day',
      'Report any missing or injured livestock to forest officials',
    ]
  },
  {
    title: '📋 Compensation Claims',
    color: '#eff6ff',
    border: '#3b82f6',
    items: [
      'Report livestock loss within 24 hours of the incident',
      'Document with photos before moving the carcass',
      'Note the date, time, and location of the incident',
      'A forest official will conduct a field verification',
      'Keep witnesses and evidence available',
      'Claims are reviewed and approved by authorized officials only',
    ]
  },
];

export default function SafetyGuide() {
  return (
    <div>
      <div className="page-header">
        <h1>🛡️ Wildlife Safety Guide</h1>
        <p>Important safety information for communities near Gir Forest</p>
      </div>

      <div className="card" style={{ marginBottom: 20, background: '#1a3a1a', color: 'white' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10, color: '#a3d9a3' }}>🆘 Emergency Contacts</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          {[['Forest Helpline','1926','#a3d9a3'],['Wildlife Emergency','1800-FOREST','#fbbf24'],['Police','100','#93c5fd']].map(([l,n,c]) => (
            <div key={l} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: '12px 16px' }}>
              <div style={{ fontSize: 11, opacity: 0.7 }}>{l}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: c }}>{n}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {GUIDE.map(section => (
          <div key={section.title} className="card" style={{ borderLeft: `4px solid ${section.border}`, background: section.color }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{section.title}</h3>
            <ul className="safety-list">
              {section.items.map((item, i) => <li key={i} style={{ fontSize: 13 }}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16, background: '#fefce8', border: '1px solid #fef08a' }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>ℹ️ About Asiatic Lions & Leopards in Gir</h4>
        <p style={{ fontSize: 13, lineHeight: 1.7 }}>
          Gir Forest is home to the last remaining wild population of Asiatic Lions and a significant leopard population. These are protected animals. 
          Human-wildlife conflict, while serious, can be mitigated through awareness, precaution, and rapid response. 
          The goal of this system is to protect <strong>both humans and wildlife</strong>. 
          Retaliatory harm to wildlife is a criminal offense under the Wildlife Protection Act.
        </p>
      </div>
    </div>
  );
}
