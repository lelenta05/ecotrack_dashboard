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
  
  SELECT CAST(dt.date_complete AS DATE) AS mois ,AVG(fill_level_pct) AS taux_moyen FROM analytics.fait_mesures fm
  INNER JOIN analytics.dim_temps dt ON dt.temps_sk= fm.temps_sk
  GROUP BY dt.date_complete ;
    ` ;
    const result =  await pool.query(query);
    // Conversion 
    const rows = result.rows.map(row => ({
      date: (row.mois.toISOString().split('T')[0]), // format AAAA-MM-JJ
      taux: parseFloat(row.taux_moyen) || 0,
    }));
        res.status(200).json(rows);
    } catch (error) {
        console.error('Erreur DB:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

