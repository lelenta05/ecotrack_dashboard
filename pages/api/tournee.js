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
    SELECT DISTINCT dt.tournee_code AS nom,SUM(fm.volume_litre)/1000 AS volume_m3 ,SUM(distance_m)/1000 AS distance_km FROM analytics.fait_mesures fm 
    INNER JOIN analytics.dim_tournees dt ON dt.tournee_sk= fm.tournee_sk
    GROUP BY dt.tournee_code
   ORDER BY dt.tournee_code;
    ` ;
    const result =  await pool.query(query);
    // Conversion 
    const rows = result.rows.map(row => ({
      nom : row.nom,
      volume: parseFloat(row.volume_m3) || 0,
      distance: parseFloat(row.distance_km) || 0 ,
    }));
        res.status(200).json(rows);
    } catch (error) {
        console.error('Erreur DB:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

