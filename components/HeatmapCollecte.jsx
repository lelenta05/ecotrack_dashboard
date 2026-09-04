import { useState, useEffect, useRef } from 'react';
import HeatmapNivo from './HeatmapNivo';

export default function HeatmapCollectes() {
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const cachedData = useRef(null); // Cache simple

  useEffect(() => {
    // Si déjà chargé, on utilise le cache
    if (cachedData.current) {
      setMatrix(cachedData.current);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchData = async () => {
      try {
        const res = await fetch('/api/heatmap-collecte', { signal: controller.signal });
        if (!res.ok) throw new Error('Erreur réseau');
        const data = await res.json();
        cachedData.current = data.matrix;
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

  // Squelette (skeleton) pendant le chargement
  if (loading) {
    return (
      <div
        style={{
          height: 450,
          background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
          borderRadius: 16,
        }}
      >
        <style jsx>{`
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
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