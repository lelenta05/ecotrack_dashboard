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
        zone_sk,
        zone_code,
        name,
        population,
        area_km2,
        geojson,
        nb_containers,
        taux_moyen_zone,
        nb_overflows
      FROM analytics.mv_zones_stats
      ORDER BY zone_code
    `;
    const result = await pool.query(query);
    const zones = result.rows.map(row => ({
      zone_sk: row.zone_sk,
      zone_code: row.zone_code,
      name: row.name,
      population: parseFloat(row.population) || 0,
      area_km2: parseFloat(row.area_km2) || 0,
      geojson: row.geojson,
      nb_containers: parseInt(row.nb_containers) || 0,
      taux_moyen_zone: parseFloat(row.taux_moyen_zone) || 0,
      nb_overflows: parseInt(row.nb_overflows) || 0,
    }));
    const response = { data: zones };
    cache = { data: response, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(response);
  } catch (error) {
    console.error('Erreur API map/zone:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}