"use client";

import { useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import DashboardPDF from './DashboardPDF';

export default function ExportPDFButton() {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      // Fetch toutes les données en parallèle
      const [kpisRes, tournéesRes, zonesRes, repartitionRes, evolutionTauxRes] =
        await Promise.all([
          fetch('/api/kpi-principaux'),
          fetch('/api/tournee'),
          fetch('/api/densite-zones'),
          fetch('/api/repartition-type'),
          fetch('/api/evolution-taux_moyen'),
        ]);

      const [kpisRaw, tournees, zones, repartition, evolutionTaux] =
        await Promise.all([
          kpisRes.json(),
          tournéesRes.json(),
          zonesRes.json(),
          repartitionRes.json(),
          evolutionTauxRes.json(),
        ]);

      const kpis = Array.isArray(kpisRaw) ? {
        volume: parseFloat(kpisRaw[0]?.volume_total_tonnes) || 0,
        collectes: parseInt(kpisRaw[0]?.nb_collectes) || 0,
        taux: parseFloat(kpisRaw[0]?.taux_moyen) || 0,
      } : kpisRaw;

      // Génération du PDF
      const blob = await pdf(
        <DashboardPDF data={{ kpis, tournees, zones, repartition, evolutionTaux }} />
      ).toBlob();

      // Téléchargement
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dashboard_${new Date().toISOString().slice(0, 10)}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur export PDF:', err);
      alert('Erreur lors de la génération du PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      style={{
        padding: '0.5rem 1.25rem',
        borderRadius: '6px',
        border: 'none',
        backgroundColor: loading ? '#ccc' : '#e53935',
        color: '#fff',
        fontSize: '0.85rem',
        fontWeight: 500,
        cursor: loading ? 'not-allowed' : 'pointer',
      }}
    >
      {loading ? ' Génération...' : ' Exporter PDF'}
    </button>
  );
}