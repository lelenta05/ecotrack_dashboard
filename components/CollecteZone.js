import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// ✅ Sorti du composant → ne se recrée pas à chaque render
const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '0.75rem',
      border: '1px solid #ccc',
      borderRadius: '4px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
    }}>
      <p style={{ margin: 0, fontWeight: 'bold' }}>{item.quartier}</p>
      <p style={{ margin: 0, color: '#666' }}>
        Volume : {item.volume.toLocaleString()} m³
      </p>
    </div>
  );
};

// ✅ Sorti du composant → stable entre renders
const tickFormatter = (value) => value.toLocaleString();

export default function CollecteZone() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // ✅ AbortController → évite memory leak si démontage
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch('/api/collecte-zone', {
          signal: controller.signal,
          next: { revalidate: 300 }, // ✅ Cache 5 min
        });
        if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error('Format de données invalide');
        setRawData(result);
      } catch (err) {
        if (err.name === 'AbortError') return; // ✅ Ignore si composant démonté
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  // ✅ useMemo → tri calculé une seule fois
  const data = useMemo(() => {
    if (!rawData) return [];
    return [...rawData].sort((a, b) => b.volume - a.volume);
  }, [rawData]);

  if (loading) return (
    <div style={{
      width: '100%', height: 600,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#999', fontSize: 14
    }}>
      Chargement des données...
    </div>
  );

  if (error) return (
    <div style={{ padding: '2rem', color: 'red', textAlign: 'center' }}>
      Erreur : {error}
    </div>
  );

  if (data.length === 0) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      Aucune donnée disponible
    </div>
  );

  return (
    <div style={{ width: '100%', height: 600 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 150, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            unit=" m³"
            tickFormatter={tickFormatter} // ✅ Référence stable
            domain={[0, 'dataMax']}
          />
          <YAxis
            type="category"
            dataKey="quartier"
            width={140}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="volume"
            fill="#4CAF50"
            name="Volume collecté (m³)"
            barSize={20}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false} // ✅ Désactive animation
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}