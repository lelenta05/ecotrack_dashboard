import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";
import { useAlerts } from "../hooks/useAlerts";

// ─── Config visuelle par niveau ───────────────────────────────────────────────
const NIVEAU_CONFIG = {
  debordement: {
    label: "Débordement",
    color: "#7c3aed",
    bg: "#f5f3ff",
    border: "#c4b5fd",
    badge: "#7c3aed",
  },
  urgent: {
    label: "Urgent",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",

    badge: "#dc2626",
  },
  critique: {
    label: "Critique",
    color: "#ea580c",
    bg: "#fff7ed",
    border: "#fed7aa",
    badge: "#ea580c",
  },
  attention: {
    label: "Attention",
    color: "#ca8a04",
    bg: "#fefce8",
    border: "#fde68a",
    badge: "#ca8a04",
  },
};

// ─── Composant principal ──────────────────────────────────────────────────────
export default function AlertsPanel() {
  const {
    alerts,
    summary,
    newAlerts,
    clearNewAlerts,
    loading,
    lastUpdated,
    refresh,
  } = useAlerts();

  const [panelOpen, setPanelOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");

  // ─── Toasts pour les nouvelles alertes urgentes ───────────────────────────
  useEffect(() => {
    if (newAlerts.length === 0) return;

    newAlerts.forEach((alert) => {
      const cfg = NIVEAU_CONFIG[alert.niveau_alerte];
      if (!cfg) return;

      toast(
        // Contenu du toast
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <span style={{ fontWeight: 700, fontSize: "13px", color: cfg.color }}>
            {cfg.icon} {cfg.label} — {alert.container_code}
          </span>
          <span style={{ fontSize: "12px", color: "#64748b" }}>
            Zone {alert.zone_name || alert.code_zone} •{" "}
            {Math.round(alert.fill_level_pct)}% rempli
          </span>
        </div>,
        {
          duration: 8000,
          style: {
            background: cfg.bg,
            border: `1px solid ${cfg.border}`,
            borderRadius: "10px",
          },
          action: {
            label: "Voir",
            onClick: () => setPanelOpen(true),
          },
        }
      );
    });

    clearNewAlerts();
  }, [newAlerts, clearNewAlerts]);

  // ─── Filtrage des alertes dans le panel ───────────────────────────────────
  const filteredAlerts =
    activeFilter === "all"
      ? alerts
      : alerts.filter((a) => a.niveau_alerte === activeFilter);

  // ─── Bandeau résumé ───────────────────────────────────────────────────────
  const hasCritical = summary.debordement > 0 || summary.urgent > 0;

  return (
    <>
      {/* Toaster Sonner — à mettre ici ou dans _app.js */}
      <Toaster position="top-right" richColors closeButton />

      {/* ── Bandeau résumé ─────────────────────────────────────────────────── */}
      {!loading && summary.total > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 16px",
            borderRadius: "10px",
            background: hasCritical ? "#fef2f2" : "#fffbeb",
            border: `1px solid ${hasCritical ? "#fecaca" : "#fde68a"}`,
            marginBottom: "16px",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          {/* Icône + texte résumé */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "20px" }}>
              {hasCritical ? " " : " "}
            </span>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: "13px", color: "#1e293b" }}>
                {summary.total} alerte{summary.total > 1 ? "s" : ""} active
                {summary.total > 1 ? "s" : ""}
              </p>
              <p style={{ margin: 0, fontSize: "11px", color: "#64748b" }}>
                Mis à jour :{" "}
                {lastUpdated
                  ? lastUpdated.toLocaleTimeString("fr-FR")
                  : "—"}
              </p>
            </div>
          </div>

          {/* Badges par niveau */}
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {Object.entries(NIVEAU_CONFIG).map(([niveau, cfg]) => {
              const count = summary[niveau];
              if (!count) return null;
              return (
                <span
                  key={niveau}
                  style={{
                    padding: "3px 10px",
                    borderRadius: "99px",
                    background: cfg.badge,
                    color: "white",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {cfg.icon} {cfg.label} : {count}
                </span>
              );
            })}
          </div>

          {/* Boutons actions */}
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={refresh}
              style={{
                padding: "5px 12px",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                background: "white",
                color: "#475569",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Actualiser
            </button>
            <button
              onClick={() => setPanelOpen(true)}
              style={{
                padding: "5px 12px",
                borderRadius: "6px",
                border: "none",
                background: hasCritical ? "#dc2626" : "#ca8a04",
                color: "white",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Voir les alertes 
            </button>
          </div>
        </div>
      )}

      {/* ── Panel latéral ──────────────────────────────────────────────────── */}
      {/* Overlay */}
      {panelOpen && (
        <div
          onClick={() => setPanelOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.35)",
            zIndex: 1100,
            backdropFilter: "blur(2px)",
          }}
        />
      )}

      {/* Panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: panelOpen ? 0 : "-420px",
          width: "420px",
          height: "100vh",
          background: "white",
          zIndex: 1200,
          boxShadow: "-4px 0 30px rgba(0,0,0,0.15)",
          display: "flex",
          flexDirection: "column",
          transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* Header panel */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#f8fafc",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#1e293b" }}>
               Alertes actives
            </h2>
            <p style={{ margin: 0, fontSize: "11px", color: "#94a3b8" }}>
              {summary.total} alerte{summary.total > 1 ? "s" : ""} - {" "}
              Polling toutes les 60s
            </p>
          </div>
          <button
            onClick={() => setPanelOpen(false)}
            style={{
              width: "32px", height: "32px",
              borderRadius: "8px", border: "1px solid #e2e8f0",
              background: "white", cursor: "pointer",
              fontSize: "16px", display: "flex",
              alignItems: "center", justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>

        {/* Filtres */}
        <div
          style={{
            padding: "10px 16px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            gap: "6px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => setActiveFilter("all")}
            style={{
              padding: "4px 10px", borderRadius: "6px", border: "1px solid",
              borderColor: activeFilter === "all" ? "#3b82f6" : "#e2e8f0",
              background: activeFilter === "all" ? "#3b82f6" : "white",
              color: activeFilter === "all" ? "white" : "#475569",
              fontSize: "11px", fontWeight: 600, cursor: "pointer",
            }}
          >
            Tous ({summary.total})
          </button>
          {Object.entries(NIVEAU_CONFIG).map(([niveau, cfg]) => {
            const count = summary[niveau];
            return (
              <button
                key={niveau}
                onClick={() => setActiveFilter(niveau)}
                style={{
                  padding: "4px 10px", borderRadius: "6px", border: "1px solid",
                  borderColor: activeFilter === niveau ? cfg.badge : "#e2e8f0",
                  background: activeFilter === niveau ? cfg.badge : "white",
                  color: activeFilter === niveau ? "white" : "#475569",
                  fontSize: "11px", fontWeight: 600, cursor: "pointer",
                  opacity: count === 0 ? 0.4 : 1,
                }}
              >
                {cfg.icon} {cfg.label} ({count || 0})
              </button>
            );
          })}
        </div>

        {/* Liste alertes */}
        <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
              Chargement...
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "40px",
              color: "#94a3b8", fontSize: "13px",
            }}>
               Aucune alerte pour ce filtre
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const cfg = NIVEAU_CONFIG[alert.niveau_alerte];
              if (!cfg) return null;

              const lastSeen = alert.timestamp_mesure
                ? new Date(alert.timestamp_mesure).toLocaleString("fr-FR")
                : "N/A";

              return (
                <div
                  key={alert.container_sk}
                  style={{
                    background: cfg.bg,
                    border: `1px solid ${cfg.border}`,
                    borderRadius: "10px",
                    padding: "12px 14px",
                    marginBottom: "8px",
                  }}
                >
                  {/* Header carte alerte */}
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "8px",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "18px" }}>{cfg.icon}</span>
                      <div>
                        <p style={{
                          margin: 0, fontWeight: 700,
                          fontSize: "13px", color: "#1e293b",
                        }}>
                          {alert.container_code}
                        </p>
                        <p style={{ margin: 0, fontSize: "11px", color: "#64748b" }}>
                          {alert.zone_name || alert.code_zone} • {alert.code_type_dechet}
                        </p>
                      </div>
                    </div>
                    <span style={{
                      padding: "2px 8px",
                      borderRadius: "99px",
                      background: cfg.badge,
                      color: "white",
                      fontSize: "10px",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}>
                      {cfg.label}
                    </span>
                  </div>

                  {/* Barre de remplissage */}
                  <div style={{ marginBottom: "8px" }}>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      fontSize: "11px", color: "#64748b", marginBottom: "4px",
                    }}>
                      <span>Taux de remplissage</span>
                      <strong style={{ color: cfg.color }}>
                        {Math.round(alert.fill_level_pct)}%
                      </strong>
                    </div>
                    <div style={{
                      height: "6px", background: "#e2e8f0",
                      borderRadius: "3px", overflow: "hidden",
                    }}>
                      <div style={{
                        width: `${Math.min(alert.fill_level_pct, 100)}%`,
                        height: "100%",
                        background: cfg.badge,
                        borderRadius: "3px",
                        transition: "width 0.4s ease",
                      }} />
                    </div>
                  </div>

                  {/* Métriques secondaires */}
                  <div style={{
                    display: "flex", gap: "12px",
                    fontSize: "11px", color: "#64748b",
                  }}>
                    <span> {alert.battery_pct ?? "N/A"}%</span>
                    <span> {alert.temperature ?? "N/A"}°C</span>
                    <span style={{ marginLeft: "auto", color: "#94a3b8" }}>
                       {lastSeen}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer panel */}
        <div style={{
          padding: "12px 16px",
          borderTop: "1px solid #e2e8f0",
          background: "#f8fafc",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <span style={{ fontSize: "11px", color: "#94a3b8" }}>
            Dernière MAJ :{" "}
            {lastUpdated ? lastUpdated.toLocaleTimeString("fr-FR") : "—"}
          </span>
          <button
            onClick={refresh}
            style={{
              padding: "6px 14px", borderRadius: "6px",
              border: "1px solid #e2e8f0", background: "white",
              color: "#475569", fontSize: "12px",
              fontWeight: 600, cursor: "pointer",
            }}
          >
             Actualiser
          </button>
        </div>
      </div>
    </>
  );
}
