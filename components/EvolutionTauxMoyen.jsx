import { useState, useEffect, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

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
      <p style={{ margin: 0, fontWeight: 'bold' }}>{item.date}</p>
      <p style={{ margin: 0 }}>Taux moyen : {item.taux.toFixed(2)}%</p>
    </div>
  );
};

export default function EvolutionTauxMoyen() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch(`/api/evolution-taux_moyen`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
        const result = await response.json();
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
    return rawData; // Suppression du filtre inutile
  }, [rawData]);

  if (loading) return (
    <div style={{
      width: '100%', height: 500,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#999', fontSize: 14
    }}>
      Chargement du graphique...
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
    <div style={{ width: '100%', height: 500 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            angle={-45}
            textAnchor="end"
            height={80}
            interval={0}
            tick={{ fontSize: 10 }}
          />
          <YAxis unit="%" domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="taux"
            stroke="#8884d8"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            name="Taux moyen de remplissage des conteneurs (%)"
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
