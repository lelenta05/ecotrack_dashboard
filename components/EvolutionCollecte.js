import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#ff0000'];

const tickFormatter = (value) =>
  value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value;

const xTickFormatter = (tick) => {
  const d = new Date(tick);
  return d.toLocaleString('fr-FR', { day: '2-digit' });
};

const labelFormatter = (label) => {
  const d = new Date(label);
  return d.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
};

const valueFormatter = (value) => `${value.toLocaleString()} m³`;

const EvolutionCollecte = () => {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hiddenSeries, setHiddenSeries] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch('/api/evolution-collecte', {
          signal: controller.signal,
          next: { revalidate: 300 },
        });
        if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
        const jsonData = await response.json();
        setRawData(jsonData);
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.error('Erreur chargement données:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const data = useMemo(() => rawData ?? [], [rawData]);

  const seriesKeys = useMemo(() =>
    data.length > 0 ? Object.keys(data[0]).filter(key => key !== 'date') : [],
    [data]
  );

  const handleLegendClick = useCallback(({ dataKey }) => {
    setHiddenSeries(prev =>
      prev.includes(dataKey)
        ? prev.filter(key => key !== dataKey)
        : [...prev, dataKey]
    );
  }, []);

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

  if (data.length === 0) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      Aucune donnée disponible
    </div>
  );

  return (
    <div style={{ width: '100%', height: 500 }}>
      <ResponsiveContainer>
        <AreaChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={xTickFormatter}
            interval={0}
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
          <Legend onClick={handleLegendClick} />
          {seriesKeys.map((type, index) =>
            !hiddenSeries.includes(type) && (
              <Area
                key={type}
                type="monotone"
                dataKey={type}
                stackId="1"
                stroke={COLORS[index % COLORS.length]}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={0.6}
                isAnimationActive={false}
              />
            )
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EvolutionCollecte;