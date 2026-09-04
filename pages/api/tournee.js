import pool from "../api/lib/db";
import {
  DASHBOARD_END_DATE,
  DASHBOARD_START_DATE,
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
        r.code_route AS nom,
        ROUND((SUM(NULLIF(c.qauntite_kg, '')::numeric) / 1000.0)::numeric, 2) AS volume,
        ROUND((MAX(r.distance_m::numeric) / 1000.0)::numeric, 2) AS distance
      FROM transactions.collections c
      INNER JOIN transactions.routes r
        ON r.id_route = c.id_route
      WHERE c.collection_at::date >= $1::date
        AND c.collection_at::date < $2::date
      GROUP BY r.id_route, r.code_route
      ORDER BY r.code_route;
    `, [DASHBOARD_START_DATE, DASHBOARD_END_DATE]);

    const rows = result.rows.map(row => ({
      nom: row.nom,
      volume: parseFloat(row.volume) || 0,
      distance: parseFloat(row.distance) || 0,
    }));

    cache = { data: rows, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Erreur API tournee:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}
