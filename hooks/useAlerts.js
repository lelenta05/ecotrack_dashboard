// Hook personnalisé pour le polling des alertes actives
// - Fetch toutes les 60 secondes
// - Détecte les NOUVELLES alertes depuis le dernier fetch (pour les toasts)
// - Retourne alerts, summary, loading, error, lastUpdated

import { useState, useEffect, useRef, useCallback } from "react";

const POLL_INTERVAL_MS = 60 * 1000; // 60 secondes

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState({
    debordement: 0,
    urgent: 0,
    critique: 0,
    attention: 0,
    total: 0,
  });
  const [newAlerts, setNewAlerts] = useState([]); // Alertes apparues depuis le dernier fetch
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Garde en mémoire les container_sk déjà connus pour détecter les nouveautés
  const knownAlertIds = useRef(new Set());
  const isFirstFetch = useRef(true);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch("/api/alerts/active");
      if (!res.ok) throw new Error("Erreur serveur");

      const json = await res.json();
      const data = json.data || [];

      // Détection des nouvelles alertes (pas présentes au fetch précédent)
      // On ignore la toute première fois pour ne pas spammer au chargement
      if (!isFirstFetch.current) {
        const fresh = data.filter(
          (a) =>
            !knownAlertIds.current.has(a.container_sk) &&
            (a.niveau_alerte === "debordement" || a.niveau_alerte === "urgent")
        );
        if (fresh.length > 0) setNewAlerts(fresh);
      }

      // Mise à jour des IDs connus
      knownAlertIds.current = new Set(data.map((a) => a.container_sk));
      isFirstFetch.current = false;

      setAlerts(data);
      setSummary(json.summary || {});
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  // Permet au composant consommateur de vider la file des nouvelles alertes
  const clearNewAlerts = useCallback(() => setNewAlerts([]), []);

  return {
    alerts,
    summary,
    newAlerts,
    clearNewAlerts,
    loading,
    error,
    lastUpdated,
    refresh: fetchAlerts,
  };
}