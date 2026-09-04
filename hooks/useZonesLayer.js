import { useEffect, useRef } from 'react';

export function useZonesLayer(leafletMapRef, zones, showZones) {
  const zoneLayersRef = useRef([]);

  useEffect(() => {
    if (!leafletMapRef.current || zones.length === 0) return;

    let cancelled = false;
    (async () => {
      const leafletModule = await import('leaflet');
      const L = leafletModule.default || leafletModule;

      zoneLayersRef.current.forEach(layer => leafletMapRef.current.removeLayer(layer));
      zoneLayersRef.current = [];

      if (!showZones || cancelled) return;

      zones.forEach(zone => {
        if (!zone.geojson) return;
        const taux = zone.taux_moyen_zone || 0;
        const fillColor = taux >= 80 ? '#ef4444' : taux >= 60 ? '#f97316' : taux >= 40 ? '#eab308' : '#22c55e';
        const polygonLayer = L.geoJSON(zone.geojson, {
          style: { color: fillColor, weight: 2, opacity: 0.8, fillColor, fillOpacity: 0.15 },
        });
        polygonLayer.bindPopup(`
          <div style="font-family: system-ui; min-width: 200px;">
            <h3 style="margin:0 0 8px; font-size:14px; font-weight:700;">${zone.name}</h3>
            <div style="display:grid; gap:4px; font-size:12px;">
              <div>Conteneurs actifs : <strong>${zone.nb_containers ?? 0}</strong></div>
              <div>Taux moyen : <strong>${taux}%</strong></div>
              <div>Débordements 24h : <strong style="color:#ef4444;">${zone.nb_overflows ?? 0}</strong></div>
              <div>Population : <strong>${zone.population?.toLocaleString?.() ?? 'N/A'}</strong></div>
              <div>Surface : <strong>${zone.area_km2 ?? 'N/A'} km²</strong></div>
            </div>
          </div>
        `);
        polygonLayer.addTo(leafletMapRef.current);
        zoneLayersRef.current.push(polygonLayer);
      });
    })();

    return () => { cancelled = true; };
  }, [leafletMapRef, zones, showZones]);
}