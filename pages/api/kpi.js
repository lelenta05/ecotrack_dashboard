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
      WITH selected_routes AS (
        SELECT DISTINCT c.id_route
        FROM transactions.collections c
        WHERE c.collection_at::date >= $1::date
          AND c.collection_at::date < $2::date
          AND c.id_route IS NOT NULL
      ),
      tournee_data AS (
        SELECT
          COALESCE(SUM(r.distance_m::numeric), 0)::numeric / 1000 AS total_distance_km,
          COALESCE(SUM((r.distance_m::numeric / 1000.0) * v.emission_co2_km::numeric), 0)::numeric AS total_co2_kg
        FROM selected_routes sr
        INNER JOIN transactions.routes r
          ON r.id_route = sr.id_route
        LEFT JOIN transactions.vehicules v
          ON v.id_vehicule = r.id_vehicule
      ),
      overflow_data AS (
        SELECT COUNT(*)::numeric AS total_overflows
        FROM analytics.mv_latest_containers
        WHERE is_overflow = true
      ),
      active_containers AS (
        SELECT COUNT(*)::numeric AS total_containers
        FROM transactions.containers
        WHERE status IS NULL OR status <> 'inactive'
      )
      SELECT
        td.total_distance_km,
        td.total_co2_kg,
        od.total_overflows,
        ac.total_containers,
        ROUND((od.total_overflows / NULLIF(ac.total_containers, 0)) * 100, 2) AS overflow_rate_pct,
        ROUND(td.total_co2_kg / NULLIF(td.total_distance_km, 0), 2) AS co2_intensity_kg_per_km
      FROM tournee_data td
      CROSS JOIN overflow_data od
      CROSS JOIN active_containers ac;
    `, [DASHBOARD_START_DATE, DASHBOARD_END_DATE]);

    const rows = result.rows.map(row => ({
      total_distance_km: parseFloat(row.total_distance_km) || 0,
      total_co2_kg: parseFloat(row.total_co2_kg) || 0,
      total_overflows: parseInt(row.total_overflows) || 0,
      total_containers: parseInt(row.total_containers) || 0,
      overflow_rate_pct: parseFloat(row.overflow_rate_pct) || 0,
      co2_intensity_kg_per_km: parseFloat(row.co2_intensity_kg_per_km) || 0,
    }));

    cache = { data: rows, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Erreur API kpi:', error);
    res.status(500).json({ error: 'Échec de la récupération des KPIs' });
  }
}
