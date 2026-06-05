import pool from "../api/lib/db";
import {
  DASHBOARD_START_DATE,
  DASHBOARD_END_DATE,
  DASHBOARD_MONTHS,
} from "../../lib/dashboardRange";

let cache = { data: null, ts: 0 };
const CACHE_TTL = 5 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  if (cache.data && Date.now() - cache.ts < CACHE_TTL) {
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    return res.status(200).json(cache.data);
  }

  try {
    // Requête sur la table agrégée daily stats
   const result = await pool.query(`
      SELECT
          TO_CHAR(DATE_TRUNC('month', dt.date_complete), 'YYYY-MM-01') AS date,
          ROUND(AVG(ads.taux_remplissage_moyenne), 2) AS taux
      FROM analytics.aggregated_daily_stats ads
      JOIN analytics.dim_temps dt
          ON dt.temps_sk = ads.temps_sk
      WHERE dt.date_complete >= $1::date
        AND dt.date_complete < $2::date
      GROUP BY DATE_TRUNC('month', dt.date_complete)
      ORDER BY DATE_TRUNC('month', dt.date_complete)
    `, [DASHBOARD_START_DATE, DASHBOARD_END_DATE]);

      const dataByMonth = Object.fromEntries(
      result.rows.map(row => [
        row.date,
        Number(row.taux)
      ])
    );

    // Fusionner avec les mois attendus (ceux du dashboard)
   const rows = DASHBOARD_MONTHS.map(month => ({
    date: month,
    taux: dataByMonth[month] ?? 0,
  }));

    cache = { data: rows, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Erreur API evolution-taux-moyen (aggregated):', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}