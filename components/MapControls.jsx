import React from 'react';

export const MapControls = ({ stats, filterStatus, setFilterStatus, showZones, setShowZones, showHeatmap, setShowHeatmap }) => {
  return (
    <div style={{
      position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 1000,
      display: 'flex', gap: 8, background: 'white', padding: '8px 12px', borderRadius: 10,
      boxShadow: '0 2px 12px rgba(0,0,0,0.15)', flexWrap: 'wrap', justifyContent: 'center',
    }}>
      {[
        { value: 'all', label: `Tous (${stats.total})` },
        { value: 'critical', label: `Critiques (${stats.critical})` },
        { value: 'overflow', label: ` Débordements (${stats.overflow})` },
      ].map(f => (
        <button key={f.value} onClick={() => setFilterStatus(f.value)} style={{
          padding: '5px 12px', borderRadius: 6, border: '1px solid',
          borderColor: filterStatus === f.value ? '#3b82f6' : '#e2e8f0',
          background: filterStatus === f.value ? '#3b82f6' : 'white',
          color: filterStatus === f.value ? 'white' : '#475569',
          fontSize: 12, fontWeight: 600, cursor: 'pointer',
        }}>
          {f.label}
        </button>
      ))}
      <div style={{ width: 1, background: '#e2e8f0', margin: '0 4px' }} />
      <button onClick={() => setShowZones(v => !v)} style={{
        padding: '5px 12px', borderRadius: 6, border: '1px solid',
        borderColor: showZones ? '#8b5cf6' : '#e2e8f0',
        background: showZones ? '#8b5cf6' : 'white',
        color: showZones ? 'white' : '#475569',
        fontSize: 12, fontWeight: 600, cursor: 'pointer',
      }}>
         Zones
      </button>
      <button onClick={() => setShowHeatmap(v => !v)} style={{
        padding: '5px 12px', borderRadius: 6, border: '1px solid',
        borderColor: showHeatmap ? '#f97316' : '#e2e8f0',
        background: showHeatmap ? '#f97316' : 'white',
        color: showHeatmap ? 'white' : '#475569',
        fontSize: 12, fontWeight: 600, cursor: 'pointer',
      }}>
         Heatmap
      </button>
    </div>
  );
};