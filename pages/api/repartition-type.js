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
        COALESCE(ct.name, 'Non défini') AS name,
        ROUND((SUM(NULLIF(c.qauntite_kg, '')::numeric) / 1000.0)::numeric, 2) AS volume_m3
      FROM transactions.collections c
      LEFT JOIN transactions.containers cn
        ON cn.id_container = c.id_container
      LEFT JOIN transactions.container_types ct
        ON ct.id_container_type = cn.container_type
      WHERE c.collection_at::date >= $1::date
        AND c.collection_at::date < $2::date
      GROUP BY ct.name
      ORDER BY volume_m3 DESC;
    `, [DASHBOARD_START_DATE, DASHBOARD_END_DATE]);

    const rows = result.rows.map(row => ({
      name: row.name,
      volume_m3: parseFloat(row.volume_m3) || 0,
    }));

    cache = { data: rows, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Erreur API repartition-type:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}
