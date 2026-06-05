import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed'];

const xTickFormatter = (tick) => {
  const d = new Date(tick);
  return d.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
};

const labelFormatter = (label) => {
  const d = new Date(label);
  return d.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
};

const tickFormatter = (value) =>
  value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value;

const valueFormatter = (value) => `${value.toLocaleString('fr-FR')} m³`;

const EvolutionCollecte = () => {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hiddenSeries, setHiddenSeries] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/evolution-collecte', { signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error(`Erreur HTTP ${r.status}`);
        return r.json();
      })
      .then(setRawData)
      .catch(err => {
        if (err.name !== 'AbortError') console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const data = useMemo(() => rawData ?? [], [rawData]);

  const seriesKeys = useMemo(() => {
    const keys = new Set();
    data.forEach(row => {
      Object.keys(row).forEach(key => {
        if (key !== 'date') keys.add(key);
      });
    });
    return Array.from(keys);
  }, [data]);

  const handleLegendClick = useCallback(({ dataKey }) => {
    setHiddenSeries(prev =>
      prev.includes(dataKey)
        ? prev.filter(k => k !== dataKey)
        : [...prev, dataKey]
    );
  }, []);

  if (loading) return (
    <div style={{
      width: '100%', height: 500, borderRadius: 8,
      background: 'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#999', fontSize: 14,
    }}>
      Chargement du graphique...
    </div>
  );

  if (!data.length) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      Aucune donnée disponible
    </div>
  );

  return (
    <div style={{ width: '100%', height: 500 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <AreaChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={xTickFormatter}
            angle={-35}
            textAnchor="end"
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            unit=" m³"
            tickFormatter={tickFormatter}
            domain={['auto', 'auto']}
          />
          <Tooltip
            formatter={valueFormatter}
            labelFormatter={labelFormatter}
          />
          <Legend
            onClick={handleLegendClick}
            wrapperStyle={{ paddingTop: '1rem' }}
          />
          {seriesKeys.map((type, index) => (
            <Area
              key={type}
              type="monotone"
              dataKey={type}
              stackId="1"
              stroke={COLORS[index % COLORS.length]}
              fill={COLORS[index % COLORS.length]}
              fillOpacity={hiddenSeries.includes(type) ? 0 : 0.6}
              strokeOpacity={hiddenSeries.includes(type) ? 0 : 1}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EvolutionCollecte;
