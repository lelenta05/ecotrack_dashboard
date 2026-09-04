"use client";

import { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function ExportPDFButton() {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const dashboard = document.getElementById('dashboard-content');

      const canvas = await html2canvas(dashboard, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#f0f2f5',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = pdfWidth / imgWidth;
      const totalHeight = imgHeight * ratio;

      let position = 0;
      let remainingHeight = totalHeight;

      // Gestion multi-pages si le dashboard est long
      while (remainingHeight > 0) {
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalHeight);
        remainingHeight -= pdfHeight;
        if (remainingHeight > 0) {
          pdf.addPage();
          position -= pdfHeight;
        }
      }

      pdf.save(`dashboard_${new Date().toISOString().slice(0, 10)}.pdf`);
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
        transition: 'background-color 0.2s',
      }}
    >
      {loading ? ' Génération...' : ' Exporter PDF'}
    </button>
  );
}