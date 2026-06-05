import { useState, useEffect, useCallback } from 'react';

export function useMapData() {
  const [containers, setContainers] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, critical: 0, overflow: 0 });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [contRes, zoneRes] = await Promise.all([
        fetch('/api/map/container'),
        fetch('/api/map/zone'),
      ]);

      if (!contRes.ok || !zoneRes.ok) {
        throw new Error('Erreur lors du chargement des données');
      }

      const contData = await contRes.json();
      const zoneData = await zoneRes.json();
      const containersList = contData.data || [];

      setContainers(containersList);
      setZones(zoneData.data || []);
      setStats({
        total: containersList.length,
        critical: containersList.filter(c => c.fill_level_pct >= 80).length,
        overflow: containersList.filter(c => c.is_overflow).length,
      });
      setError(null);
    } catch (err) {
      setError(err.message || 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(fetchData, 0);
    const interval = setInterval(fetchData, 5 * 60 * 1000);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [fetchData]);

  return { containers, zones, loading, error, stats };
}
