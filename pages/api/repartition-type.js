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
    SELECT td.name, SUM(fm.volume_litre)/1000 AS volume_m3 FROM analytics.fait_mesures fm
    INNER JOIN analytics.dim_type_dechets td ON td.type_dechet_sk = fm.type_dechet_sk
    GROUP BY td.name
    ORDER BY td.name;
    ` ;
    const result =  await pool.query(query);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erreur au niveau de la database :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

