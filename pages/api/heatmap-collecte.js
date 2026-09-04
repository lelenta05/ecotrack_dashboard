import pool from "../api/lib/db";

let cache = { data: null, ts: 0 };
const CACHE_TTL = 5 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  if (cache.data && Date.now() - cache.ts < CACHE_TTL) {
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(200).json(cache.data);
  }

  try {
    const query = `
      SELECT 
        EXTRACT(dow FROM timestamp_mesure) AS jour,
        EXTRACT(hour FROM timestamp_mesure) AS heure,
        ROUND((SUM(volume_litre) / 1000.0)::numeric, 2) AS total_m3
      FROM analytics.fait_mesures
      WHERE volume_litre IS NOT NULL  
      GROUP BY jour, heure
      ORDER BY jour, heure;
    `;
    const result = await pool.query(query);

    // Matrice 24x7 (heures × jours)
    const matrix = Array.from({ length: 24 }, () => Array(7).fill(0));
    result.rows.forEach(row => {
      const j = parseInt(row.jour);
      const h = parseInt(row.heure);
      matrix[h][j] = parseFloat(row.total_m3) || 0;
    });

    const response = {
      matrix,
      xLabels: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
      yLabels: Array.from({ length: 24 }, (_, i) => `${i}h`),
    };
    cache = { data: response, ts: Date.now() };
    res.status(200).json(response);
  } catch (error) {
    console.error('Erreur API heatmap-collecte:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}