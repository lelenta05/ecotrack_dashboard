import pool from "../api/lib/db";
import {
  DASHBOARD_END_SK,
  DASHBOARD_START_SK,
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
    const result = await pool.query(`
      SELECT
        COALESCE(z.name, 'Zone ' || ads.zone_sk::text) AS label,
        ROUND(AVG(ads.taux_remplissage_moyenne), 2) AS taux_remplissage
      FROM analytics.aggregated_daily_stats ads
      LEFT JOIN transactions.zones z
        ON z.id_zone = ads.zone_sk
      WHERE ads.temps_sk BETWEEN $1 AND $2
      GROUP BY ads.zone_sk, z.name
      ORDER BY taux_remplissage DESC;
    `, [DASHBOARD_START_SK, DASHBOARD_END_SK]);

    const rows = result.rows.map(row => ({
      label: row.label,
      taux_remplissage: parseFloat(row.taux_remplissage) || 0,
    }));

    cache = { data: rows, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Erreur API taux-remplissage:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}
