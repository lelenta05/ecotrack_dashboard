import pool from "../lib/db";

let cache = { data: null, ts: 0 };
const CACHE_TTL = 5 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  if (cache.data && Date.now() - cache.ts < CACHE_TTL) {
    return res.status(200).json(cache.data);
  }

  try {
    const query = `
  SELECT
    f.container_sk,
    d.container_code,
    d.capacity_l,
    d.code_zone,
    d.code_type_dechet,
    t.name AS type_dechet_name,
    ST_X(d.location::geometry) AS longitude,
    ST_Y(d.location::geometry) AS latitude,
    z.name AS zone_name,
    f.fill_level_pct,
    f.is_overflow,
    f.temperature,
    f.battery_pct,
    f.timestamp_mesure
  FROM analytics.mv_latest_containers f
  JOIN analytics.dim_containers d ON d.container_sk::text = f.container_sk::text
  LEFT JOIN analytics.dim_zones z ON z.zone_code = d.code_zone
  LEFT JOIN analytics.dim_type_dechets t ON t.code_type_dechet = d.code_type_dechet
  WHERE d.is_current = true
  ORDER BY d.container_code
`;
    const result = await pool.query(query);
    const containers = result.rows.map(row => ({
  container_sk:      row.container_sk,
  container_code:    row.container_code,
  capacity_l:        row.capacity_l != null ? parseFloat(row.capacity_l) : null,
  code_zone:         row.code_zone,
  code_type_dechet:  row.code_type_dechet,
  type_dechet_name:  row.type_dechet_name,  
  longitude:         parseFloat(row.longitude) || 0,
  latitude:          parseFloat(row.latitude) || 0,
  zone_name:         row.zone_name,
  fill_level_pct:    parseFloat(row.fill_level_pct) || 0,
  is_overflow:       row.is_overflow,
  temperature:       row.temperature != null ? parseFloat(row.temperature) : null,
  battery_pct:       row.battery_pct != null ? parseFloat(row.battery_pct) : null,
  timestamp_mesure:  row.timestamp_mesure,
}));
    const response = { data: containers };
    cache = { data: response, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(response);
  } catch (error) {
    console.error('Erreur API map/container:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
} 