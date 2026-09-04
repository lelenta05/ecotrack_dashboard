import { useState } from "react";

export default function ExportExcelButton() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // null | "success" | "error"

  const handleExport = async () => {
    try {
      setLoading(true);
      setStatus(null);

      const res = await fetch("/api/export/excel");

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erreur serveur");
      }

      // Récupère le blob binaire et déclenche le téléchargement
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ECOTRACK_Export_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setStatus("success");
      // Reset du statut après 3s
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error("[ExportExcel]", err);
      setStatus("error");
      setTimeout(() => setStatus(null), 4000);
    } finally {
      setLoading(false);
    }
  };

  // ── Styles dynamiques selon l'état ───────────────────────────────────────
  const bgColor =
    status === "success" ? "#16a34a"
    : status === "error"   ? "#dc2626"
    : loading              ? "#94a3b8"
    : "#16a34a";

  const label =
    status === "success" ? " Téléchargé !"
    : status === "error"  ? " Erreur"
    : loading             ? "Génération..."
    : " Exporter Excel";

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: "6px" }}>
      <button
        onClick={handleExport}
        disabled={loading}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "9px 18px",
          borderRadius: "8px",
          border: "none",
          background: bgColor,
          color: "white",
          fontSize: "13px",
          fontWeight: 700,
          cursor: loading ? "not-allowed" : "pointer",
          transition: "background 0.2s, transform 0.1s",
          boxShadow: "0 2px 8px rgba(22,163,74,0.25)",
          transform: loading ? "scale(0.98)" : "scale(1)",
        }}
      >
        {/* Spinner pendant le chargement */}
        {loading && (
          <span
            style={{
              width: "14px",
              height: "14px",
              border: "2px solid rgba(255,255,255,0.4)",
              borderTop: "2px solid white",
              borderRadius: "50%",
              animation: "spin 0.7s linear infinite",
              display: "inline-block",
              flexShrink: 0,
            }}
          />
        )}
        {label}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}