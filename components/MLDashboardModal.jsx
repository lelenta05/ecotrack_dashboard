import { useState, useEffect } from "react";

const API_BASE = "http://127.0.0.1:8000";

const INITIAL_FORM = {
  container_sk: "",
  date_prediction: new Date().toISOString().split('T')[0],
  hour: 9,
  day_of_week: 1,
  day_of_month: 4,
  is_weekend: 0,
  is_peak_hour: 1,
  fill_rate_1h_ago: 45.0,
  fill_rate_24h_ago: 40.0,
  fill_rate_7d_ago: 38.0,
};

const CLASSE_CONFIG = {
  faible:  { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", icon: "▼", label: "Faible" },
  moyen:   { color: "#ea580c", bg: "#fff7ed", border: "#fed7aa", icon: "◆", label: "Moyen"  },
  plein:   { color: "#dc2626", bg: "#fef2f2", border: "#fecaca", icon: "▲", label: "Plein"  },
};

const Field = ({ label, name, value, onChange, step = 1, min, max }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
    <label style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
      {label}
    </label>
    <input
      type="number"
      name={name}
      value={value}
      step={step}
      min={min}
      max={max}
      onChange={onChange}
      style={{
        padding: "8px 12px",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#1e293b",
        background: "#f8fafc",
        outline: "none",
        width: "100%",
        boxSizing: "border-box",
      }}
    />
  </div>
);

export default function MLDashboardModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [containers, setContainers] = useState([]);
  const [loadingContainers, setLoadingContainers] = useState(false);

  // Charger la liste des conteneurs à l'ouverture du modal
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoadingContainers(true);
      fetch(`${API_BASE}/containers`)
        .then(res => {
          if (!res.ok) throw new Error("Erreur chargement conteneurs");
          return res.json();
        })
        .then(data => {
          setContainers(data);
          if (data.length > 0 && !form.container_sk) {
            setForm(prev => ({ ...prev, container_sk: data[0].container_sk }));
          }
        })
        .catch(err => setError(err.message))
        .finally(() => setLoadingContainers(false));
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: parseFloat(value) }));
  };

  const handleSelectContainer = (e) => {
    setForm(prev => ({ ...prev, container_sk: parseInt(e.target.value) }));
  };

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch(`${API_BASE}/predict_and_store`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Erreur API");
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000,
    }}>
      <div style={{
        maxWidth: "850px", width: "90%", maxHeight: "90vh", overflowY: "auto",
        background: "#f8fafc", borderRadius: "24px", padding: "24px",
        boxShadow: "0 20px 35px -10px rgba(0,0,0,0.3)",
      }}>
        {/* En‑tête */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#1e293b" }}>
            Dashboard ML - Prédiction de remplissage
          </h2>
          <button onClick={onClose} style={{
            background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#64748b"
          }}>✕</button>
        </div>

        {/* Formulaire */}
        <div style={{ background: "white", borderRadius: "16px", padding: "20px", marginBottom: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
            <div>
              <label style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", display: "block", marginBottom: "4px" }}>
                Conteneur
              </label>
              {loadingContainers ? (
                <div style={{ padding: "8px", background: "#f1f5f9", borderRadius: "8px" }}>Chargement...</div>
              ) : (
                <select
                  value={form.container_sk}
                  onChange={handleSelectContainer}
                  style={{
                    width: "100%", padding: "8px 12px", borderRadius: "8px",
                    border: "1px solid #e2e8f0", background: "#f8fafc", fontSize: "13px", fontWeight: 500
                  }}
                >
                  {containers.map(c => (
                    <option key={c.container_sk} value={c.container_sk}>
                      {c.container_sk}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", display: "block", marginBottom: "4px" }}>
                Date de la prédiction
              </label>
              <input
                type="date"
                name="date_prediction"
                value={form.date_prediction}
                onChange={(e) => setForm({ ...form, date_prediction: e.target.value })}
                style={{
                  width: "100%", padding: "8px 12px", borderRadius: "8px",
                  border: "1px solid #e2e8f0", background: "#f8fafc"
                }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", marginBottom: "20px" }}>
            <Field label="Heure (0-23)" name="hour" value={form.hour} onChange={handleChange} min={0} max={23} />
            <Field label="Jour semaine (0-6)" name="day_of_week" value={form.day_of_week} onChange={handleChange} min={0} max={6} />
            <Field label="Jour du mois" name="day_of_month" value={form.day_of_month} onChange={handleChange} min={1} max={31} />
            <Field label="Weekend (0/1)" name="is_weekend" value={form.is_weekend} onChange={handleChange} min={0} max={1} />
            <Field label="Heure pointe (0/1)" name="is_peak_hour" value={form.is_peak_hour} onChange={handleChange} min={0} max={1} />
            <Field label="Remplissage -1h (%)" name="fill_rate_1h_ago" value={form.fill_rate_1h_ago} onChange={handleChange} step={0.1} min={0} max={100} />
            <Field label="Remplissage -24h (%)" name="fill_rate_24h_ago" value={form.fill_rate_24h_ago} onChange={handleChange} step={0.1} min={0} max={100} />
            <Field label="Remplissage -7j (%)" name="fill_rate_7d_ago" value={form.fill_rate_7d_ago} onChange={handleChange} step={0.1} min={0} max={100} />
          </div>

          <button
            onClick={handlePredict}
            disabled={loading || !form.container_sk}
            style={{
              width: "100%", padding: "12px",
              background: loading || !form.container_sk ? "#94a3b8" : "#16a34a",
              color: "white", border: "none", borderRadius: "10px",
              fontSize: "14px", fontWeight: 700, cursor: loading || !form.container_sk ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Prédiction en cours..." : "Lancer la prédiction "}
          </button>
        </div>

        {error && (
          <div style={{
            padding: "12px", background: "#fef2f2", border: "1px solid #fecaca",
            borderRadius: "12px", color: "#dc2626", marginBottom: "20px", fontSize: "13px"
          }}>
            {error}
          </div>
        )}

        {results && (
          <div style={{ background: "white", borderRadius: "16px", padding: "20px" }}>
            <h3 style={{ margin: "0 0 12px", fontSize: "16px" }}>
              Résultat pour le conteneur {results.container_sk}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div>
                <p style={{ fontSize: "11px", color: "#64748b", margin: "0 0 4px" }}>
                  Taux de remplissage prédit
                </p>
                <p style={{ fontSize: "36px", fontWeight: "bold", margin: "0" }}>
                  {results.prediction_fill_rate}%
                </p>
                <div style={{ background: "#e2e8f0", height: "8px", borderRadius: "4px", marginTop: "8px" }}>
                  <div style={{
                    width: `${results.prediction_fill_rate}%`,
                    background: results.prediction_fill_rate < 30 ? "#16a34a" : results.prediction_fill_rate < 70 ? "#ea580c" : "#dc2626",
                    height: "100%", borderRadius: "4px"
                  }} />
                </div>
                <p style={{ fontSize: "11px", marginTop: "8px", color: "#475569" }}>
                  Confiance : {results.confidence}%
                </p>
              </div>
              <div style={{
                textAlign: "center",
                background: CLASSE_CONFIG[results.classe]?.bg || "#fff",
                borderRadius: "12px", padding: "12px"
              }}>
                <p style={{ fontSize: "20px", fontWeight: "bold", color: CLASSE_CONFIG[results.classe]?.color, margin: "4px 0" }}>
                  {results.classe}
                </p>
                <span style={{
                  display: "inline-block",
                  background: CLASSE_CONFIG[results.classe]?.color,
                  padding: "2px 10px", borderRadius: "20px", color: "white", fontSize: "11px", fontWeight: "bold"
                }}>
                  {CLASSE_CONFIG[results.classe]?.label}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}