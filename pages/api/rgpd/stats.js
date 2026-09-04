import pool from "../lib/db";
let cachedData = null;
let lastFetch = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes (ajustez selon besoin)

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Vérifier le cache
  const now = Date.now();
  if (cachedData && (now - lastFetch) < CACHE_TTL) {
    return res.status(200).json(cachedData);
  }

  try {
    // Exécuter les requêtes en parallèle
    const [
      usersStats,
      retentionStats,
      mesuresAnonymisation
    ] = await Promise.all([
      // Utilisateurs (counts)
      pool.query(`
        SELECT
          COUNT(*) AS total_agent,
          COUNT(*) FILTER (WHERE is_active = 'true') AS agent_actifs,
          COUNT(*) FILTER (WHERE is_active = 'false') AS agent_inactifs
        FROM transactions.users
      `),
      // Signalements
      pool.query(`
        SELECT
          COUNT(*) AS total_signalements,
          COUNT(*) FILTER (WHERE NULLIF(created_at, '')::timestamp >= NOW() - INTERVAL '30 days') AS signalements_30j,
          COUNT(*) FILTER (WHERE NULLIF(created_at, '')::timestamp >= NOW() - INTERVAL '90 days') AS signalements_90j,
          MIN(NULLIF(created_at, '')::timestamp) AS plus_ancien,
          MAX(NULLIF(created_at, '')::timestamp) AS plus_recent
        FROM transactions.signalements
      `),
      // Mesures IoT
      pool.query(`
        SELECT
          COUNT(*) AS total_mesures,
          COUNT(DISTINCT container_sk) AS conteneurs_distincts,
          COUNT(DISTINCT capteur_sk) AS capteurs_distincts,
          MIN(timestamp_mesure) AS mesure_plus_ancienne,
          MAX(timestamp_mesure) AS mesure_plus_recente
        FROM analytics.fait_mesures
      `)
    ]);

    const users = usersStats.rows[0] || {};
    const retention = retentionStats.rows[0] || {};
    const mesures = mesuresAnonymisation.rows[0] || {};

    // Données quasi statiques (on les code ici pour éviter une requête)
    const dataTypes = [
      { table: "Agent", champ: "email", categorie: "Contact", sensibilite: "Haute", description: "Identifiant unique", protection: "Clair" },
      { table: "Agent", champ: "firstname", categorie: "Identité", sensibilite: "Moyenne", description: "Prénom", protection: "Clair" },
      { table: "Agent", champ: "lastname", categorie: "Identité", sensibilite: "Moyenne", description: "Nom", protection: "Clair" },
      { table: "Agent", champ: "password", categorie: "Auth", sensibilite: "Haute", description: "Hash bcrypt", protection: "Hashé" },
      { table: "SIGNALEMENTS", champ: "id_user", categorie: "Traçabilité", sensibilite: "Moyenne", description: "Lien user", protection: "FK" },
      { table: "MESURES", champ: "container_sk", categorie: "IoT", sensibilite: "Faible", description: "Conteneur", protection: "Anonymisé" },
      { table: "MESURES", champ: "capteur_sk", categorie: "IoT", sensibilite: "Faible", description: "Capteur", protection: "Anonymisé" }
    ];

    const droitsRGPD = [
      { droit: "Droit d’information", statut: "implémenté", detail: "Politique RGPD accessible" },
      { droit: "Droit d’accès", statut: "implémenté", detail: "Consultation profil utilisateur" },
      { droit: "Droit de rectification", statut: "implémenté", detail: "Modification profil" },
      { droit: "Droit à l’effacement", statut: "implémenté", detail: "Désactivation compte" },
      { droit: "Portabilité", statut: "implémenté", detail: "Export données" }
    ];

    const retentionPolicy = [
      { type: "Utilisateurs", duree: "12 mois", base_legale: "Contrat" },
      { type: "IoT", duree: "12 mois", base_legale: "Intérêt légitime" },
      { type: "Signalements", duree: "12 mois", base_legale: "Intérêt légitime" }
    ];

    const result = {
      agent: {
        total: Number(users.total_agent || 0),
        actifs: Number(users.agent_actifs || 0),
        inactifs: Number(users.agent_inactifs || 0)
      },
      data_types: dataTypes,
      signalements: {
        total: Number(retention.total_signalements || 0),
        derniers_30j: Number(retention.signalements_30j || 0),
        derniers_90j: Number(retention.signalements_90j || 0),
        plus_ancien: retention.plus_ancien || null,
        plus_recent: retention.plus_recent || null
      },
      mesures_iot: {
        total: Number(mesures.total_mesures || 0),
        conteneurs_distincts: Number(mesures.conteneurs_distincts || 0),
        capteurs_distincts: Number(mesures.capteurs_distincts || 0),
        plus_ancienne: mesures.mesure_plus_ancienne || null,
        plus_recente: mesures.mesure_plus_recente || null,
        anonymise: true
      },
      droits_rgpd: droitsRGPD,
      retention_policy: retentionPolicy
    };

    // Mettre en cache
    cachedData = result;
    lastFetch = now;

    return res.status(200).json(result);
  } catch (error) {
    console.error("[RGPD API ERROR]", error);
    return res.status(500).json({
      error: "Erreur serveur RGPD",
      detail: error.message
    });
  }
}