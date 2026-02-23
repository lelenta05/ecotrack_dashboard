// pages/api/evolution-collecte.js
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const result = await pool.query(`
      SELECT 
        CAST(dt.date_complete AS DATE) AS mois,
        td.name AS type_dechet,
        SUM(volume_litre)/1000 AS volume_m3
      FROM analytics.fait_mesures fm
      INNER JOIN analytics.dim_type_dechets td 
        ON fm.type_dechet_sk = td.type_dechet_sk 
      INNER JOIN analytics.dim_temps dt 
        ON dt.temps_sk = fm.temps_sk
      GROUP BY dt.date_complete, td.name
      ORDER BY dt.date_complete ;
    `);

    // Pivot pour Recharts : une ligne par mois, une colonne par type
   const rawData = result.rows;

    // Pivot pour Recharts : une ligne par mois, une colonne par type
    const grouped = {};
    rawData.forEach(row => {
      const monthKey = row.mois.toISOString(); // ISO string pour Recharts
      if (!grouped[monthKey]) grouped[monthKey] = { date: monthKey };
      grouped[monthKey][row.type_dechet] = parseFloat(row.volume_m3);
    });

    const formattedData = Object.values(grouped);

    res.status(200).json(formattedData);

  } catch (error) {
    console.error('Erreur DB:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}