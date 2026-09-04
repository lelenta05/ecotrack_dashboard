import { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0', '#FF6B6B'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div style={{ backgroundColor: '#fff', padding: '0.5rem', border: '1px solid #ccc' }}>
      <p><strong>{item.name}</strong></p>
      <p>Volume : {item.valeur.toLocaleString()} m³</p>
      <p>Part : {item.percent} %</p>
    </div>
  );
};

const renderLabel = ({ name, percent }) => `${name} ${percent}%`;

export default function RepartitionDonut() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch(`/api/repartition-type`, { signal: controller.signal });
        if (!response.ok) throw new Error('Erreur réseau');
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error('Les données ne sont pas un tableau');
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

  const { data, total } = useMemo(() => {
    if (!rawData) return { data: [], total: 0 };

    const totalSum = rawData.reduce((acc, item) => acc + (item.volume_m3 || 0), 0);

    const data = rawData.map(item => ({
      name: item.name,
      valeur: item.volume_m3,
      percent: totalSum > 0 ? ((item.volume_m3 / totalSum) * 100).toFixed(1) : 0,
    }));

    return { data, total: totalSum };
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
    <div style={{ padding: '1rem', color: 'red' }}>
      Erreur : {error}
    </div>
  );

  if (data.length === 0) return (
    <div style={{ padding: '1rem' }}>
      Aucune donnée disponible
    </div>
  );

  return (
    <div style={{ width: '100%', height: 500, position: 'relative' }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={120}
            paddingAngle={2}
            dataKey="valeur"
            label={renderLabel}
            labelLine={true}
            isAnimationActive={false}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        pointerEvents: 'none',
        fontSize: '1.2rem',
        fontWeight: 'bold',
        color: '#333'
      }}>
        Total<br />{total.toLocaleString()} m³
      </div>
    </div>
  );
}
