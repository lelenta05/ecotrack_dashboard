import React, { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useMapData } from '../hooks/useMapData';
import { useLeafletMap } from '../hooks/useLeafletMap';
import { useZonesLayer } from '../hooks/useZonesLayer';
import { useContainersMarkers } from '../hooks/useContainersMarkers';
import { useHeatmapLayer } from '../hooks/useHeatmapLayer';
import { MapControls } from './MapControls';
import { Legend } from './Legend';

const MapContainer = () => {
  const mapRef = useRef(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showZones, setShowZones] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const { containers, zones, loading, error, stats } = useMapData();
  const leafletMapRef = useLeafletMap(mapRef, !loading);

  useZonesLayer(leafletMapRef, zones, showZones);
  useContainersMarkers(leafletMapRef, containers, filterStatus);
  useHeatmapLayer(leafletMapRef, containers, showHeatmap);

  if (loading) {
    return (
      <div style={{ height: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 12, flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: '4px solid #e2e8f0', borderTop: '4px solid #3b82f6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: '#64748b', margin: 0, fontSize: 14 }}>Chargement de la carte...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ height: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fef2f2', borderRadius: 12, flexDirection: 'column', gap: 8 }}>
        <p style={{ color: '#dc2626', fontWeight: 700 }}>Erreur de chargement</p>
        <p style={{ color: '#64748b', fontSize: 13 }}>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
      <MapControls
        stats={stats}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        showZones={showZones}
        setShowZones={setShowZones}
        showHeatmap={showHeatmap}
        setShowHeatmap={setShowHeatmap}
      />
      <div ref={mapRef} style={{ height: 600, width: '100%' }} />
      <Legend />
    </div>
  );
};

export default dynamic(() => Promise.resolve(MapContainer), { ssr: false });