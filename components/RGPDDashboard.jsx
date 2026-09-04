import { useEffect, useState } from "react";

// ── Config couleurs sensibilité ───────────────────────────────────────────────
const SENSIBILITE_CONFIG = {
  Haute:   { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" },
  Moyenne: { bg: "#fff7ed", color: "#ea580c", border: "#fed7aa" },
  Faible:  { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" },
};

// ── Config statut droits RGPD ─────────────────────────────────────────────────
const STATUT_CONFIG = {
  implémenté: { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" },
  partiel:    { bg: "#fff7ed", color: "#ea580c", border: "#fed7aa" },
  planifié:   { bg: "#f8fafc", color: "#64748b", border: "#e2e8f0" },
};

// ── Composant KPI card ────────────────────────────────────────────────────────
const KPICard = ({ label, value, sub, color = "#16a34a" }) => (
  <div style={{
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "16px 20px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  }}>
    <p style={{ margin: 0, fontSize: "22px", fontWeight: 800, color }}>
      {value}
    </p>
    <p style={{ margin: "4px 0 0", fontSize: "12px", fontWeight: 600, color: "#64748b" }}>
      {label}
    </p>
    {sub && (
      <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#94a3b8" }}>{sub}</p>
    )}
  </div>
);

// ── Composant section ─────────────────────────────────────────────────────────
const Section = ({ title, children }) => (
  <div style={{
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  }}>
    <div style={{
      padding: "14px 20px",
      borderBottom: "1px solid #f1f5f9",
      background: "#f8fafc",
    }}>
      <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#1e293b" }}>
        {title}
      </h3>
    </div>
    <div style={{ padding: "16px 20px" }}>{children}</div>
  </div>
);

// ── Composant principal ───────────────────────────────────────────────────────
export default function RGPDDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/rgpd/stats")
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.detail || json.error || `Erreur ${r.status}`);
        return json;
      })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      height: "300px", flexDirection: "column", gap: "12px",
    }}>
      <div style={{
        width: "36px", height: "36px",
        border: "4px solid #e2e8f0", borderTop: "4px solid #16a34a",
        borderRadius: "50%", animation: "spin 0.8s linear infinite",
      }} />
      <p style={{ color: "#64748b", margin: 0, fontSize: "13px" }}>
        Chargement conformité RGPD...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{
      padding: "24px", background: "#fef2f2", borderRadius: "12px",
      color: "#dc2626", textAlign: "center",
    }}>
      Erreur chargement : {error}
    </div>
  );

  if (!data) return null;

  // Calcul score conformité global
  const droitsRGPD = Array.isArray(data.droits_rgpd) ? data.droits_rgpd : [];
  const droitsImpl = droitsRGPD.filter((d) => d.statut === "implémenté").length;
  const droitsTotal = droitsRGPD.length;
  const scoreConformite = Math.round((droitsImpl / droitsTotal) * 100);

  const agent = data.agent || { total: 0, actifs: 0, inactifs: 0 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* ── Bandeau titre ──────────────────────────────────────────────── */}
      <div style={{
        background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
        borderRadius: "12px", padding: "20px 24px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: "12px",
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "white" }}>
            Dashboard Conformité RGPD - ECOTRACK
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "rgba(255,255,255,0.75)" }}>
            Règlement Général sur la Protection des Données
          </p>
        </div>
        <div style={{
          background: "rgba(255,255,255,0.15)",
          borderRadius: "10px", padding: "10px 18px", textAlign: "center",
        }}>
          <p style={{ margin: 0, fontSize: "28px", fontWeight: 900, color: "white" }}>
            {scoreConformite}%
          </p>
          <p style={{ margin: 0, fontSize: "11px", color: "rgba(255,255,255,0.8)" }}>
            Score conformité
          </p>
        </div>
      </div>

      {/* ── KPIs résumé ────────────────────────────────────────────────── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "12px",
      }}>
        <KPICard
          label="Utilisateurs concernés"
          value={agent.total}
          sub={`${agent.actifs} actifs · ${agent.inactifs} inactifs`}
          color="#3b82f6"
        />
        <KPICard
          label="Champs personnels recensés"
          value={data.data_types.length}
          sub="Dans l'inventaire RGPD"
          color="#8b5cf6"
        />
        <KPICard
          label="Mesures IoT stockées"
          value={data.mesures_iot.total.toLocaleString()}
          sub="Anonymisées (sans lien direct l'user)"
          color="#16a34a"
        />
        <KPICard
          label="Droits implémentés"
          value={`${droitsImpl}/${droitsTotal}`}
          sub={`Score : ${scoreConformite}%`}
          color="#ea580c"
        />
      </div>

      {/* ── Section 1 : Inventaire données personnelles ─────────────────── */}
      <Section title="Inventaire des données personnelles stockées">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Table", "Champ", "Catégorie", "Sensibilité", "Description", "Protection"].map((h) => (
                  <th key={h} style={{
                    padding: "10px 12px", textAlign: "left",
                    fontWeight: 700, color: "#475569",
                    borderBottom: "2px solid #e2e8f0",
                    whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.data_types.map((row, i) => {
                const cfg = SENSIBILITE_CONFIG[row.sensibilite] || SENSIBILITE_CONFIG.Faible;
                return (
                  <tr key={i} style={{
                    background: i % 2 === 0 ? "#ffffff" : "#f8fafc",
                    borderBottom: "1px solid #f1f5f9",
                  }}>
                    <td style={{ padding: "10px 12px", fontWeight: 600, color: "#1e293b", fontFamily: "monospace" }}>
                      {row.table}
                    </td>
                    <td style={{ padding: "10px 12px", fontFamily: "monospace", color: "#64748b" }}>
                      {row.champ}
                    </td>
                    <td style={{ padding: "10px 12px", color: "#475569" }}>
                      {row.categorie}
                    </td>
                    <td style={{ padding: "10px 12px" }}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "99px",
                        background: cfg.bg, color: cfg.color,
                        border: `1px solid ${cfg.border}`,
                        fontWeight: 700, fontSize: "11px",
                      }}>
                        {row.sensibilite}
                      </span>
                    </td>
                    <td style={{ padding: "10px 12px", color: "#64748b" }}>
                      {row.description}
                    </td>
                    <td style={{ padding: "10px 12px" }}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "6px",
                        background: "#f0fdf4", color: "#16a34a",
                        fontSize: "11px", fontWeight: 600,
                      }}>
                        {row.protection}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {/* ── Section 2 : Droits utilisateurs ────────────────────────────── */}
      <Section title="Droits des personnes concernées (Art.RGPD)">
        <div style={{ display: "grid", gap: "10px" }}>
          {droitsRGPD.map((droit, i) => {
            const cfg = STATUT_CONFIG[droit.statut] || STATUT_CONFIG.planifié;
            return (
              <div key={i} style={{
                padding: "12px 16px", borderRadius: "8px",
                background: cfg.bg, border: `1px solid ${cfg.border}`,
              }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: "13px", color: "#1e293b" }}>
                  {droit.droit}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>
                  {droit.detail}
                </p>
                <span style={{
                  display: "inline-block", marginTop: "8px",
                  padding: "2px 8px", borderRadius: "99px",
                  background: cfg.color, color: "white",
                  fontSize: "10px", fontWeight: 600,
                }}>
                  {droit.statut}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ── Section 3 : Politique de rétention ─────────────────────────── */}
      <Section title="Politique de rétention des données">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Type de données", "Durée de conservation", "Base légale"].map((h) => (
                  <th key={h} style={{
                    padding: "10px 12px", textAlign: "left",
                    fontWeight: 700, color: "#475569",
                    borderBottom: "2px solid #e2e8f0",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.retention_policy.map((row, i) => (
                <tr key={i} style={{
                  background: i % 2 === 0 ? "#ffffff" : "#f8fafc",
                  borderBottom: "1px solid #f1f5f9",
                }}>
                  <td style={{ padding: "10px 12px", fontWeight: 600, color: "#1e293b" }}>
                    {row.type}
                  </td>
                  <td style={{ padding: "10px 12px" }}>
                    <span style={{
                      padding: "3px 10px", borderRadius: "6px",
                      background: "#eff6ff", color: "#2563eb",
                      fontWeight: 600, fontSize: "11px",
                    }}>
                      {row.duree}
                    </span>
                  </td>
                  <td style={{ padding: "10px 12px", color: "#64748b" }}>
                    {row.base_legale}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{
          marginTop: "16px", padding: "14px 16px",
          background: "#f8fafc", borderRadius: "8px",
          border: "1px solid #e2e8f0", fontSize: "12px",
        }}>
          <p style={{ margin: "0 0 8px", fontWeight: 700, color: "#1e293b" }}>
            Signalements citoyens — données réelles
          </p>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", color: "#475569" }}>
            <span>Total : <strong>{data.signalements.total}</strong></span>
            <span>30 derniers jours : <strong>{data.signalements.derniers_30j}</strong></span>
            <span>90 derniers jours : <strong>{data.signalements.derniers_90j}</strong></span>
            {data.signalements.plus_ancien && (
              <span>Plus ancien : <strong>
                {new Date(data.signalements.plus_ancien).toLocaleDateString("fr-FR")}
              </strong></span>
            )}
          </div>
        </div>
      </Section>

      {/* ── Section 4 : Anonymisation mesures IoT ──────────────────────── */}
      <Section title="Anonymisation des mesures IoT">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>

          <div style={{
            gridColumn: "1 / -1",
            padding: "14px 18px", borderRadius: "10px",
            background: "#f0fdf4", border: "1px solid #bbf7d0",
          }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: "13px", color: "#15803d" }}>
              Mesures IoT anonymisées
            </p>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#16a34a" }}>
              Les {data.mesures_iot.total.toLocaleString()} mesures sont liées à des
              conteneurs (identifiants techniques), jamais directement à des utilisateurs.
              Aucune donnée personnelle dans les tables de mesures.
            </p>
          </div>

          {[
            { label: "Total mesures", value: data.mesures_iot.total.toLocaleString() },
            { label: "Conteneurs distincts", value: data.mesures_iot.conteneurs_distincts },
            { label: "Capteurs distincts", value: data.mesures_iot.capteurs_distincts },
            { label: "Lien direct user → mesure", value: "Aucun" },
          ].map((item, i) => (
            <div key={i} style={{
              padding: "12px 16px", borderRadius: "8px",
              background: "#f8fafc", border: "1px solid #e2e8f0",
            }}>
              <p style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "#1e293b" }}>
                {item.value}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#64748b" }}>
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {data.mesures_iot.plus_ancienne && (
          <div style={{
            marginTop: "12px", padding: "12px 16px",
            background: "#fffbeb", borderRadius: "8px",
            border: "1px solid #fde68a", fontSize: "12px", color: "#92400e",
          }}>
            Données actuellement conservées du{" "}
            <strong>{new Date(data.mesures_iot.plus_ancienne).toLocaleDateString("fr-FR")}</strong>
            {" "}au{" "}
            <strong>{new Date(data.mesures_iot.plus_recente).toLocaleDateString("fr-FR")}</strong>
            {" "}— conformément à la politique de rétention de 12 mois.
          </div>
        )}
      </Section>

      <div style={{
        textAlign: "center", padding: "12px",
        fontSize: "11px", color: "#94a3b8",
      }}>
        Dashboard RGPD ECOTRACK — Mis à jour le {new Date().toLocaleString("fr-FR")} •
        Conforme RGPD (UE) 2016/679
      </div>
    </div>
  );
}