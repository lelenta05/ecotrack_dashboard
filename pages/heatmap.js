import { useState, useEffect } from 'react';
import HeatmapNivo from '../components/HeatmapNivo';

export default function HeatmapPage() {
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        const res = await fetch('/api/heatmap-collecte', { signal: controller.signal });
        if (!res.ok) throw new Error('Erreur réseau');
        const data = await res.json();
        setMatrix(data.matrix);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div style={{
        height: 500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc',
        borderRadius: 12,
        color: '#94a3b8',
      }}>
        Chargement de la heatmap…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', color: '#ef4444', textAlign: 'center' }}>
        Erreur : {error}
      </div>
    );
  }

  return <HeatmapNivo matrix={matrix} />;
}