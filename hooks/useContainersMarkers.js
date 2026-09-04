import { useEffect, useRef } from 'react';

export function useContainersMarkers(leafletMapRef, containers, filterStatus) {
  const clusterGroupRef = useRef(null);

  useEffect(() => {
    if (!leafletMapRef.current || containers.length === 0) return;

    let cancelled = false;
    (async () => {
      const leafletModule = await import('leaflet');
      const L = leafletModule.default || leafletModule;
      await import('leaflet.markercluster');

      if (clusterGroupRef.current) {
        leafletMapRef.current.removeLayer(clusterGroupRef.current);
        clusterGroupRef.current = null;
      }

      const filtered = containers.filter(c => {
        if (filterStatus === 'critical') return c.fill_level_pct >= 80;
        if (filterStatus === 'overflow') return c.is_overflow;
        return true;
      });

      if (cancelled) return;

      const clusterGroup = L.markerClusterGroup({ maxClusterRadius: 50, disableClusteringAtZoom: 15 });

      filtered.forEach(container => {
        if (!container.latitude || !container.longitude) return;
        const fill = container.fill_level_pct || 0;
        const isOverflow = container.is_overflow;
        const color = isOverflow ? '#7c3aed'
          : fill >= 90 ? '#ef4444'
          : fill >= 80 ? '#f97316'
          : fill >= 60 ? '#eab308'
          : '#22c55e';

        const icon = L.divIcon({
          className: '',
          html: `<div style="width:36px; height:36px; background:${color}; border:2px solid white; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; color:white; box-shadow:0 2px 6px rgba(0,0,0,0.35);">${isOverflow ? '⚠' : Math.round(fill) + '%'}</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
          popupAnchor: [0, -20],
        });

        const marker = L.marker([container.latitude, container.longitude], { icon });

        const lastSeen = container.timestamp_mesure
          ? new Date(container.timestamp_mesure).toLocaleString('fr-FR')
          : 'N/A';
        const batteryColor = container.battery_pct > 50 ? '#22c55e'
          : container.battery_pct > 20 ? '#eab308'
          : '#ef4444';

        marker.bindPopup(`
          <div style="font-family:system-ui; min-width:220px; padding:4px;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
              <div style="width:12px; height:12px; background:${color}; border-radius:50%;"></div>
              <h3 style="margin:0; font-size:14px; font-weight:700;">Conteneur ${container.container_code}</h3>
            </div>
            <div style="display:grid; gap:6px; font-size:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span>Remplissage</span>
                <div style="display:flex; align-items:center; gap:6px;">
                  <div style="width:80px; height:8px; background:#e2e8f0; border-radius:4px; overflow:hidden;">
                    <div style="width:${fill}%; height:100%; background:${color}; border-radius:4px;"></div>
                  </div>
                  <strong style="color:${color};">${Math.round(fill)}%</strong>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Capacité</span>
                <strong>${container.capacity_l != null ? Math.round(container.capacity_l) : 'N/A'} L</strong>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Zone</span>
                <strong>${container.zone_name || container.code_zone || 'N/A'}</strong>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Type déchet</span>
                <strong>${container.type_dechet_name || container.code_type_dechet || 'N/A'}</strong>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Température</span>
                <strong>${container.temperature != null ? `${Math.round(container.temperature * 10) / 10}°C` : 'N/A'}</strong>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>Batterie</span>
                <strong style="color:${batteryColor};">${container.battery_pct != null ? `${Math.round(container.battery_pct)}%` : 'N/A'}</strong>
              </div>
              ${isOverflow ? `<div style="background:#fef2f2; border:1px solid #fecaca; border-radius:6px; padding:6px; color:#dc2626; font-weight:600; text-align:center;">⚠ DÉBORDEMENT DÉTECTÉ</div>` : ''}
              <div style="border-top:1px solid #e2e8f0; padding-top:6px; color:#94a3b8; font-size:11px;">Dernière mesure : ${lastSeen}</div>
            </div>
          </div>
        `);
        clusterGroup.addLayer(marker);
      });

      leafletMapRef.current.addLayer(clusterGroup);
      clusterGroupRef.current = clusterGroup;
    })();

    return () => { cancelled = true; };
  }, [leafletMapRef, containers, filterStatus]);
}