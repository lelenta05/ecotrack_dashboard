import { useEffect, useRef } from 'react';

export function useHeatmapLayer(leafletMapRef, containers, showHeatmap) {
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!leafletMapRef.current || containers.length === 0) return;

    let cancelled = false;
    (async () => {
      if (heatLayerRef.current) {
        leafletMapRef.current.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }
      if (!showHeatmap) return;

      try {
        await import('leaflet.heat');
        const leafletModule = await import('leaflet');
        const L = leafletModule.default || leafletModule;
        if (cancelled) return;

        const heatPoints = containers
          .filter(c => c.latitude && c.longitude)
          .map(c => [c.latitude, c.longitude, (c.fill_level_pct || 0) / 100]);

        heatLayerRef.current = L.heatLayer(heatPoints, {
          radius: 35,
          blur: 25,
          maxZoom: 17,
          gradient: { 0.0: '#22c55e', 0.4: '#eab308', 0.7: '#f97316', 1.0: '#ef4444' },
        }).addTo(leafletMapRef.current);
      } catch (e) {
        console.warn('leaflet.heat non installé. Lance : npm install leaflet.heat');
      }
    })();

    return () => { cancelled = true; };
  }, [leafletMapRef, containers, showHeatmap]);
}