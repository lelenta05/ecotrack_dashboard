import { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '0.5rem',
      border: '1px solid #ccc',
      borderRadius: '4px',
      boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
    }}>
      <p style={{ margin: 0, fontWeight: 'bold' }}>Container {item.container_sk}</p>
      <p style={{ margin: 0 }}>Taux de remplissage : {item.taux_remplissage.toFixed(2)} %</p>
    </div>
  );
};

export default function TauxRemplissageChart() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch('/api/distribution-taux_pct', {
          signal: controller.signal,
          next: { revalidate: 300 },
        });
        if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error('Format de données invalide');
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

  const data = useMemo(() => {
    if (!rawData) return [];
    return rawData;
  }, [rawData]);

  if (loading) return (
    <div style={{
      width: '100%', height: 500,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#999', fontSize: 14
    }}>
      Chargement des données...
    </div>
  );

  if (error) return (
    <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
      Erreur : {error}
    </div>
  );

  if (data.length === 0) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      Aucune donnée disponible
    </div>
  );

  return (
    <div style={{ width: '100%', height: 500 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="container_sk"
            label={{ value: 'Container', position: 'bottom', offset: 0 }}
          />
          <YAxis
            label={{ value: 'Taux de remplissage (%)', angle: -90, position: 'insideLeft' }}
            domain={[0, 60]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="taux_remplissage"
            fill="#4CAF50"
            name="Taux remplissage (%)"
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}