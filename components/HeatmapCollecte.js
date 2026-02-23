import { useState, useEffect, useMemo } from 'react';
import HeatMap from 'react-heatmap-grid';

const cellRender = (value) => value ? value.toLocaleString() : '';

const cellStyle = (background, value) => ({
  background,
  fontSize: '11px',
  color: '#000',
  border: '1px solid #ccc',
});

export default function HeatmapCollectes() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch('/api/heatmap-collectes', {
          signal: controller.signal,
          next: { revalidate: 300 },
        });
        if (!response.ok) throw new Error('Erreur réseau');
        const result = await response.json();
        if (!result.matrix) throw new Error('Données invalides');
        setRawData(result);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const data = useMemo(() => rawData, [rawData]);

  if (loading) return (
    <div style={{
      width: '100%', height: 300,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#999', fontSize: 14
    }}>
      Chargement de la carte de chaleur...
    </div>
  );

  if (error) return (
    <div style={{ padding: '2rem', color: 'red', textAlign: 'center' }}>
      Erreur : {error}
    </div>
  );

  if (!data) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      Aucune donnée
    </div>
  );

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <HeatMap
        xLabels={data.xLabels}
        yLabels={data.yLabels}
        data={data.matrix}
        width={120}
        height={40}
        cellStyle={cellStyle}
        cellRender={cellRender}
      />
    </div>
  );
}