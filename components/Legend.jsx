import React from 'react';

export const Legend = () => (
  <div style={{
    position: 'absolute', bottom: 24, right: 12, zIndex: 1000,
    background: 'white', padding: '10px 14px', borderRadius: 10,
    boxShadow: '0 2px 12px rgba(0,0,0,0.15)', fontSize: 11, minWidth: 150,
  }}>
    <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: 12 }}> Taux de remplissage</p>
    {[
      { color: '#22c55e', label: '< 60% — Stable' },
      { color: '#eab308', label: '60–80% — Attention' },
      { color: '#f97316', label: '80–90% — Critique' },
      { color: '#ef4444', label: '> 90% — Urgent' },
      { color: '#7c3aed', label: 'Débordement' },
    ].map(item => (
      <div key={item.color} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: item.color }} />
        <span style={{ color: '#475569' }}>{item.label}</span>
      </div>
    ))}
  </div>
);