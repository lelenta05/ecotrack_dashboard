import pool from "../lib/db";

let cache = { data: null, ts: 0 };
const CACHE_TTL = 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  if (cache.data && Date.now() - cache.ts < CACHE_TTL) {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
    return res.status(200).json(cache.data);
  }

  try {
    const result = await pool.query(`
      SELECT
        f.container_sk,
        d.container_code,
        d.code_zone,
        z.name AS zone_name,
        d.code_type_dechet,
        ST_X(d.location::geometry) AS longitude,
        ST_Y(d.location::geometry) AS latitude,
        f.fill_level_pct,
        f.is_overflow,
        f.battery_pct,
        f.temperature,
        f.timestamp_mesure,
        CASE
          WHEN is_overflow THEN 'debordement'
          WHEN fill_level_pct > 90 THEN 'urgent'
          WHEN fill_level_pct BETWEEN 80 AND 90 THEN 'critique'
          WHEN fill_level_pct BETWEEN 60 AND 80 THEN 'attention'
          ELSE NULL
        END AS niveau_alerte
      FROM analytics.mv_latest_containers f
      JOIN analytics.dim_containers d
        ON d.container_sk::text = f.container_sk::text
      LEFT JOIN analytics.dim_zones z
        ON z.zone_code = d.code_zone
      WHERE d.is_current = true
        AND (f.is_overflow = true OR f.fill_level_pct > 60)
      ORDER BY
        CASE
          WHEN f.is_overflow THEN 1
          WHEN f.fill_level_pct > 90 THEN 2
          WHEN f.fill_level_pct > 80 THEN 3
          ELSE 4
        END,
        f.fill_level_pct DESC;
    `);

    const rows = result.rows;
    const summary = {
      debordement: rows.filter(a => a.niveau_alerte === 'debordement').length,
      urgent: rows.filter(a => a.niveau_alerte === 'urgent').length,
      critique: rows.filter(a => a.niveau_alerte === 'critique').length,
      attention: rows.filter(a => a.niveau_alerte === 'attention').length,
      total: rows.length,
    };

    const response = {
      success: true,
      summary,
      data: rows,
    };

    cache = { data: response, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
    return res.status(200).json(response);
  } catch (error) {
    console.error('[API /alerts/active] Erreur :', error);
    return res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des alertes',
      detail: error.message,
    });
  }
}
