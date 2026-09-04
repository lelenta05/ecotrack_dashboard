import { useEffect, useRef } from 'react';

export function useLeafletMap(mapRef, enabled = true) {
  const leafletMapRef = useRef(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || !mapRef.current || leafletMapRef.current) return;

    let mapInstance;
    (async () => {
      const leafletModule = await import('leaflet');
      const L = leafletModule.default || leafletModule;

      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: '/leaflet/marker-icon-2x.png',
        iconUrl: '/leaflet/marker-icon.png',
        shadowUrl: '/leaflet/marker-shadow.png',
      });

      mapInstance = L.map(mapRef.current, {
        center: [48.8566, 2.3522],
        zoom: 13,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapInstance);

      leafletMapRef.current = mapInstance;
    })();

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [enabled, mapRef]);

  return leafletMapRef;
}