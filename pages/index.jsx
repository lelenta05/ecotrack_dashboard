// importation de nos components
import { useState } from "react";
import dynamic from "next/dynamic";
import ExportPDFButton from '../components/ExportPDFButton';
import EvolutionCollecte from '@/components/EvolutionCollecte';
import RepartitionDonut from '@/components/RepartitionType';
import DistributionTaux from '@/components/DistributionTaux';
import EvolutionTauxMoyen from '@/components/EvolutionTauxMoyen';
import Tournee from '@/components/Tournee';
import KpiGlobaux from '@/components/KpiGlobaux';
import AlertsPanel from '@/components/AlertsPanel';
import ExportExcelButton from '@/components/ExportExcelButton';
import RGPDDashboard from '@/components/RGPDDashboard';
import Modal from '@/components/Modal';
import HeatmapCollectes from '@/components/HeatmapCollecte';
import { Leaf } from "lucide-react";
import MLDashboardModal from '@/components/MLDashboardModal';   

const MapContainers = dynamic(() => import("@/components/MapContainers"), {
  ssr: false,
});

// ─── Carte KPI ────────────────────────────────────────────────────────────────
function SectionTitle({ children }) {
  return (
    <h2 style={{
      fontSize: "1rem",
      fontWeight: 600,
      color: "#444",
      margin: "0 0 1rem 0",
      paddingBottom: "0.5rem",
      borderBottom: "2px solid #eee",
    }}>
      {children}
    </h2>
  );
}

// ─── Boutons export ───────────────────────────────────────────────────────────
function ExportButtons() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      <ExportPDFButton />
      <ExportExcelButton />
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard() {
  const [isRgpdModalOpen, setIsRgpdModalOpen] = useState(false);
  const [isMlModalOpen, setIsMlModalOpen] = useState(false);  
  const [showMap, setShowMap] = useState(false);

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#f0f2f5",
      fontFamily: "Inter, system-ui, sans-serif",
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: "#fff",
        padding: "1rem 2rem",
        borderBottom: "1px solid #e0e0e0",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      }}>
        <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 700, color: "#222", display: "flex", alignItems: "center", gap: "8px" }}>
          <Leaf size={40} color="#12e05e" />
          ECOTRACK
          <span style={{ marginLeft: 12, fontSize: "0.85rem", fontWeight: 500, color: "#64748b" }}>
            Janvier - mars 2025
          </span>
        </h1>
      </div>

      {/* Contenu principal */}
      <div id="dashboard-content" style={{ padding: "1.5rem 2rem", maxWidth: 1600, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginBottom: "20px" }}>
          <button
            onClick={() => setIsMlModalOpen(true)}
            style={{
              padding: "10px 20px",
              backgroundColor: "#2563eb",   // Bleu pour ML
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
             Dashboard ML
          </button>
          <button
            onClick={() => setIsRgpdModalOpen(true)}
            style={{
              padding: "10px 20px",
              backgroundColor: "#16a34a",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
             Conformité RGPD
          </button>
        </div>

        <AlertsPanel />

        {/* ── KPIs ── */}
        <section style={{ marginBottom: "2rem" }}>
          <SectionTitle>KPIs Principaux</SectionTitle>
          <KpiGlobaux />
        </section>

        {/* ── Grille 2x2 graphiques ── */}
        <section style={{ marginBottom: "2rem" }}>
          <SectionTitle>Graphiques</SectionTitle>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "1.5rem",
          }}>
            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>Évolution Volume</h3>
              <EvolutionCollecte />
            </div>
            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>Répartition par Type</h3>
              <RepartitionDonut />
            </div>
            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>Distribution taux remplissage</h3>
              <DistributionTaux />
            </div>
            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>Évolution du taux moyen</h3>
              <EvolutionTauxMoyen />
            </div>
          </div>
        </section>

        {/* ── Performance tournée ── */}
        <section style={{ marginBottom: "2rem" }}>
          <SectionTitle>Performance tournées</SectionTitle>
          <div style={cardStyle}>
            <Tournee />
          </div>
        </section>

        {/* ── Heatmap ── */}
        <section style={{ marginBottom: "2rem" }}>
          <SectionTitle>Heatmap des collectes</SectionTitle>
          <div style={{ overflowX: 'auto' }}>
            <HeatmapCollectes />
          </div>
        </section>
        {/* ── Carte interactive PostGIS ── */}
        <section style={{ marginBottom: "2rem" }}>
          <SectionTitle>Carte interactive PostGIS</SectionTitle>
          <div style={cardStyle}>
            {showMap ? (
              <MapContainers />
            ) : (
              <div style={{
                minHeight: 180,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: 12,
                color: "#64748b",
              }}>
                <p style={{ margin: 0, fontSize: 14 }}>
                  Cliquez ci-dessous pour afficher la carte interactive des collectes.
                </p>
                <button
                  type="button"
                  onClick={() => setShowMap(true)}
                  style={{
                    padding: "9px 16px",
                    borderRadius: 8,
                    border: "1px solid #16a34a",
                    background: "#16a34a",
                    color: "white",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Afficher la carte
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Modal RGPD */}
        <Modal isOpen={isRgpdModalOpen} onClose={() => setIsRgpdModalOpen(false)}>
          <RGPDDashboard />
        </Modal>

        {/* Modal Machine Learning */}
        <MLDashboardModal isOpen={isMlModalOpen} onClose={() => setIsMlModalOpen(false)} />

        {/* ── Export ── */}
        <section style={{ marginBottom: "2rem" }}>
          <SectionTitle>Exports</SectionTitle>
          <div style={{ ...cardStyle, display: "flex", alignItems: "center" }}>
            <ExportButtons />
          </div>
        </section>
      </div>
    </div>
  );
}

// ─── Styles partagés ──────────────────────────────────────────────────────────
const cardStyle = {
  backgroundColor: "#fff",
  borderRadius: "10px",
  padding: "1.25rem",
  boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
};

const cardTitleStyle = {
  margin: "0 0 1rem 0",
  fontSize: "0.95rem",
  fontWeight: 600,
  color: "#555",
};

// ─── Export ───────────────────────────────────────────────────────────────
export default function IndexPage() {
  return <Dashboard />;
}