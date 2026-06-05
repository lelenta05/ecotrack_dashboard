import { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';

const getBarColor = (taux) => {
  if (taux >= 80) return '#ef4444';
  if (taux >= 60) return '#f97316';
  if (taux >= 40) return '#eab308';
  return '#22c55e';
};

export default function DistributionTaux() {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [limit, setLimit] = useState(20); // Valeur par défaut : 20 zones

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/distribution-taux_pct', { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`Erreur ${res.status}`);
        return res.json();
      })
      .then(data => {
        setRawData(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') setError(err.message);
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  // Trier et limiter les données selon le choix utilisateur
  const displayData = useMemo(() => {
    if (!rawData.length) return [];
    // Trier par taux décroissant
    const sorted = [...rawData].sort((a, b) => b.taux_remplissage - a.taux_remplissage);
    if (limit === -1) return sorted;
    return sorted.slice(0, limit);
  }, [rawData, limit]);

  // Ajuster la hauteur du graphique proportionnellement au nombre d'éléments
  const chartHeight = Math.min(600, Math.max(300, displayData.length * 25));

  if (loading) {
    return (
      <div style={{
        width: '100%', height: 400,
        background: 'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#999'
      }}>
        Chargement des taux...
      </div>
    );
  }

  if (error) {
    return <div style={{ color: 'red', padding: '2rem', textAlign: 'center' }}>Erreur : {error}</div>;
  }

  if (!displayData.length) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Aucune donnée</div>;
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Sélecteur de nombre de zones */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <label style={{ fontSize: '12px', color: '#475569' }}>Afficher :</label>
        <select
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '12px' }}
        >
          <option value={10}>10 zones</option>
          <option value={20}>20 zones</option>
          <option value={50}>50 zones</option>
          <option value={100}>100 zones</option>
          <option value={-1}>Toutes ({rawData.length})</option>
        </select>
      </div>

      <ResponsiveContainer width="100%" height={chartHeight}>
        <BarChart
          data={displayData}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 130, bottom: 10 }}
        >
          <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="label" width={120} tick={{ fontSize: 10 }} />
          <Tooltip formatter={(value) => `${value} %`} />
          <Bar dataKey="taux_remplissage" name="Taux moyen">
            {displayData.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={getBarColor(entry.taux_remplissage)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Légende des couleurs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: 14, height: 14, background: '#22c55e', borderRadius: 2 }} />
          <span style={{ fontSize: 11 }}>&lt; 40% (Stable)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: 14, height: 14, background: '#eab308', borderRadius: 2 }} />
          <span style={{ fontSize: 11 }}>40–60% (Surveillance)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: 14, height: 14, background: '#f97316', borderRadius: 2 }} />
          <span style={{ fontSize: 11 }}>60–80% (Attention)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: 14, height: 14, background: '#ef4444', borderRadius: 2 }} />
          <span style={{ fontSize: 11 }}>&gt; 80% (Critique)</span>
        </div>
      </div>
    </div>
  );
}
