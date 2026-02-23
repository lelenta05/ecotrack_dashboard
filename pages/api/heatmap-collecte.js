import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    // Exemple : volume total par jour de semaine et heure
    // Utilisez EXTRACT pour obtenir le jour de semaine (dow) et l'heure
    const query = `
      SELECT 
        EXTRACT(dow FROM date_heure) AS jour,  -- 0=dimanche, 1=lundi...
        EXTRACT(hour FROM date_heure) AS heure,
        SUM(volume_litre) AS total
      FROM analytics.fait_mesures
      WHERE volume_litre IS NOT NULL
      GROUP BY jour, heure
      ORDER BY jour, heure;
    `;

    const result = await pool.query(query);

    // Construire une matrice 24x7 avec les valeurs (ou 0 si pas de donnée)
    const matrix = Array.from({ length: 24 }, () => Array(7).fill(0));

    result.rows.forEach(row => {
      const j = parseInt(row.jour);
      const h = parseInt(row.heure);
      matrix[h][j] = parseFloat(row.total) || 0;
    });

    // Envoyer la matrice et les étiquettes
    res.status(200).json({
      matrix,
      xLabels: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
      yLabels: Array.from({ length: 24 }, (_, i) => `${i}h`),
    });
  } catch (error) {
    console.error('Erreur DB:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}