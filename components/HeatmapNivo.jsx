import { useMemo, useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const ResponsiveHeatMap = dynamic(
  () => import('@nivo/heatmap').then((mod) => mod.ResponsiveHeatMap),
  { ssr: false }
);

const JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const HEURES = Array.from({ length: 24 }, (_, i) => `${i}h`);

const formatValue = (val) => {
  if (!val || val === 0) return '';
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
  if (val >= 1) return val.toFixed(1);
  return val.toFixed(2);
};

export default function HeatmapNivo({ matrix }) {
  const [containerHeight, setContainerHeight] = useState(500);
  const containerRef = useRef(null);
  const [windowWidth, setWindowWidth] = useState(1200);

  // Ajuster la hauteur et la rotation en fonction de la largeur
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        setWindowWidth(width);
        const newHeight = Math.min(700, Math.max(400, width * 0.6));
        setContainerHeight(newHeight);
      }
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const chartData = useMemo(() => {
    if (!matrix || matrix.length === 0) return [];
    return HEURES.map((heure, hIdx) => ({
      id: heure,
      data: JOURS.map((jour, jIdx) => ({
        x: jour,
        y: matrix[hIdx]?.[jIdx] ?? 0,
      })),
    }));
  }, [matrix]);

  const maxValue = useMemo(() => {
    if (!matrix || matrix.length === 0) return 0;
    return Math.max(...matrix.flat(), 0);
  }, [matrix]);

  // Marges adaptatives
  const margin = useMemo(() => ({
    top: 20,
    right: windowWidth < 768 ? 10 : 20,
    bottom: 70,
    left: windowWidth < 768 ? 50 : 70,
  }), [windowWidth]);

  const tickRotation = windowWidth < 768 ? 45 : 0;

  if (!matrix || matrix.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
        Aucune donnée disponible
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        background: '#ffffff',
        borderRadius: 16,
        padding: '1rem',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        border: '1px solid #e2e8f0',
        overflowX: 'auto',
      }}
    >
      <div style={{ marginBottom: 16 }}>
        <p style={{ margin: 0, fontSize: 14, color: '#64748b' }}>
          Volume total collecté (m³) par jour et par heure
        </p>
      </div>

      <div style={{ height: containerHeight, minHeight: 350, width: '100%' }}>
        <ResponsiveHeatMap
          data={chartData}
          keys={JOURS}
          indexBy="id"
          margin={margin}
          forceSquare={false}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 8,
            tickRotation: tickRotation,
            legend: 'Jour de la semaine',
            legendPosition: 'middle',
            legendOffset: 50,
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 8,
            tickRotation: 0,
            legend: 'Heure',
            legendPosition: 'middle',
            legendOffset: -55,
          }}
          colors={{
            type: 'sequential',
            scheme: 'reds',
            minValue: 0,
            maxValue: maxValue,
          }}
          minValue={0}
          maxValue={maxValue}
          emptyColor="#f1f5f9"
          borderWidth={1}
          borderColor="#e2e8f0"
          cellOpacity={1}
          hoverTarget="cell"
          enableLabels={false}
          animate={false}           
          motionConfig="default"
          tooltip={({ cell }) => {
            const jour = cell.data.x;
            const heure = cell.serieId;
            const volume = Number(cell.value || 0).toFixed(2);
            return (
              <div style={{
                background: '#ffffff',
                padding: '12px 16px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
                fontSize: '13px',
                color: '#0f172a',
                minWidth: '180px',
              }}>
                <div style={{ fontWeight: 700, marginBottom: '8px', color: '#dc2626' }}>
                  {jour} • {heure}
                </div>
                <div><strong>Jour :</strong> {jour}</div>
                <div><strong>Heure :</strong> {heure}</div>
                <div><strong>Volume :</strong> {volume} m³</div>
              </div>
            );
          }}
          cellComponent={({ cell }) => {
            const value = cell.value ?? 0;
            const ratio = maxValue > 0 ? value / maxValue : 0;
            return (
              <g transform={`translate(${cell.x}, ${cell.y})`}>
                <rect
                  width={cell.width}
                  height={cell.height}
                  rx={3}
                  ry={3}
                  fill={cell.color}
                  stroke={cell.isHovered ? '#0f172a' : '#e2e8f0'}
                  strokeWidth={cell.isHovered ? 2 : 1}
                />
                {cell.width > 35 && cell.height > 20 && value > 0 && (
                  <text
                    x={cell.width / 2}
                    y={cell.height / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      fill: ratio > 0.55 ? '#ffffff' : '#1e293b',
                      pointerEvents: 'none',
                    }}
                  >
                    {formatValue(value)}
                  </text>
                )}
              </g>
            );
          }}
          theme={{
            background: 'transparent',
            text: { fontSize: 12, fill: '#334155' },
            axis: {
              domain: { line: { stroke: '#cbd5e1' } },
              ticks: {
                line: { stroke: '#cbd5e1' },
                text: { fontSize: 11, fill: '#475569' },
              },
              legend: { text: { fontSize: 13, fontWeight: 600, fill: '#0f172a' } },
            },
            grid: { line: { stroke: '#e2e8f0' } },
          }}
        />
      </div>

      {/* Légende responsive */}
      <div style={{
        marginTop: 20,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 12, color: '#64748b' }}>Faible</span>
        <div style={{
          width: 'clamp(120px, 40%, 200px)',
          height: 12,
          borderRadius: 999,
          background: 'linear-gradient(to right, #fee2e2, #fca5a5, #ef4444, #991b1b)',
          border: '1px solid #e2e8f0',
        }} />
        <span style={{ fontSize: 12, color: '#64748b' }}>Élevé</span>
        <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>(m³)</span>
      </div>
    </div>
  );
}