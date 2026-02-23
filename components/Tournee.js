import { useState, useEffect, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '0.75rem',
      border: '1px solid #ccc',
      borderRadius: '4px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
    }}>
      <p style={{ margin: 0, fontWeight: 'bold' }}>{point.nom}</p>
      <p style={{ margin: 0 }}>Volume : {point.volume.toFixed(2)} m³</p>
      <p style={{ margin: 0 }}>Distance : {point.distance.toFixed(2)} km</p>
    </div>
  );
};

const xTickFormatter = (value) => value.toFixed(2);
const yTickFormatter = (value) => value.toFixed(2);

export default function Tournee() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch('/api/tournee', {
          signal: controller.signal,
          next: { revalidate: 300 },
        });
        if (!response.ok) throw new Error('Erreur réseau');
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error('Données invalides');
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

  const data = useMemo(() => rawData ?? [], [rawData]);

  if (loading) return (
    <div style={{
      width: '100%', height: 500,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#999', fontSize: 14
    }}>
      Chargement...
    </div>
  );

  if (error) return (
    <div style={{ padding: '2rem', color: 'red', textAlign: 'center' }}>
      Erreur : {error}
    </div>
  );

  if (data.length === 0) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      Aucune donnée
    </div>
  );

  return (
    <div style={{ width: '100%', height: 500 }}>
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="distance"
            name="Distance"
            unit=" km"
            tickFormatter={xTickFormatter}
            label={{ value: 'Distance (km)', position: 'bottom', offset: 0 }}
          />
          <YAxis
            type="number"
            dataKey="volume"
            name="Volume"
            unit=" m³"
            tickFormatter={yTickFormatter}
            label={{ value: 'Volume (m³)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Scatter
            name="Tournées"
            data={data}
            fill="#8884d8"
            isAnimationActive={false}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}