// import du client postgresql
import { Pool } from "pg";


//Creation d'un pool de connexion a la database 
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    // requete a execute 
    const query = 
    `
    SELECT 
    left(dz.name, length(dz.name) - position(' ' in reverse(dz.name))) AS quartier,
    SUM(fm.volume_litre)/1000 AS volume_m3
    FROM analytics.fait_mesures fm
    INNER JOIN analytics.dim_zones dz ON dz.zone_sk = fm.zone_sk
    GROUP BY quartier
    ORDER BY volume_m3 ASC;
    ` ;
    const result =  await pool.query(query);
    // Conversion 
        const rows = result.rows.map(row => ({
        quartier: row.quartier,
        volume: parseFloat(row.volume_m3) || 0
        }));
        res.status(200).json(rows);
    } catch (error) {
        console.error('Erreur DB:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

