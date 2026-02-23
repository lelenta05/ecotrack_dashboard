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
   const query = 
    `
   SELECT DISTINCT dc.container_sk ,AVG(fm.fill_level_pct) AS taux_remplissage FROM analytics.fait_mesures fm
    INNER JOIN analytics.dim_containers dc ON dc.container_sk = fm.container_sk
    GROUP BY dc.container_sk ;  
    ` ;
    const result =  await pool.query(query);
    // Conversion 
        const rows = result.rows.map(row => ({
        container_sk : row.container_sk,
        taux_remplissage: parseFloat(row.taux_remplissage) || 0
        }));
        res.status(200).json(rows);
    } catch (error) {
        console.error('Erreur DB:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

