import { useState, useEffect, useMemo } from 'react';

const KPICard = ({ title, value, color, subtitle }) => (
  <div style={{
    backgroundColor: '#f5f5f5',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center',
  }}>
    <h3 style={{ margin: 0, fontSize: '1rem', color: '#666' }}>{title}</h3>
    <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color }}>
      {value}
    </p>
    {subtitle && <small>{subtitle}</small>}
  </div>
);

const SkeletonCard = () => (
  <div style={{
    height: 120,
    borderRadius: '8px',
    background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  }} />
);

export default function KPIPrincipaux() {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const response = await fetch(`/api/kpi`, {
          signal: controller.signal,
          next: { revalidate: 300 },
        });
        if (!response.ok) throw new Error('Erreur réseau');
        const data = await response.json();
        setRawData(data);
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

  const kpis = useMemo(() => {
    if (!rawData || !rawData[0]) return null;
    const d = rawData[0];

    return [
      {
        title: 'Distance totale parcourue',
        value: `${(parseFloat(d.total_distance_km) ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })} km`,
        color: '#2196F3',
        subtitle: 'parcourue par les véhicules'
      },
      {
        title: 'Émissions CO₂ totales',
        value: `${(parseFloat(d.total_co2_kg) ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })} kg`,
        color: '#4CAF50',
        subtitle: 'équivalent CO₂'
      },
      {
        title: 'Débordements',
        value: (parseInt(d.total_overflows) ?? 0).toLocaleString(),
        color: '#FF9800',
        subtitle: 'sur la période'
      },
      {
        title: 'Taux de débordement',
        value: `${(parseFloat(d.overflow_rate_pct) ?? 0).toFixed(1)} %`,
        color: '#F44336',
        subtitle: 'débordements / conteneurs actifs'
      },
      {
        title: 'Intensité carbone',
        value: `${(parseFloat(d.co2_intensity_kg_per_km) ?? 0).toFixed(2)} kg/km`,
        color: '#9C27B0',
        subtitle: 'CO₂ par km parcouru'
      },
      {
        title: 'Conteneurs actifs',
        value: (parseInt(d.total_containers) ?? 0).toLocaleString(),
        color: '#607D8B',
        subtitle: 'au total'
      }
    ];
  }, [rawData]);

  if (loading) return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1rem',
      marginTop: '1rem',
    }}>
      {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );

  if (error) return (
    <div style={{ padding: '1rem', color: 'red', textAlign: 'center' }}>
      Erreur : {error}
    </div>
  );

  if (!kpis) return null;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: '1rem',
      marginTop: '1rem',
    }}>
      {kpis.map((kpi) => (
        <KPICard key={kpi.title} {...kpi} />
      ))}
    </div>
  );
}