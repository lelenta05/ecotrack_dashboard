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
    // Tester la connexion en exécutant une requête simple
    const result = await pool.query('SELECT NOW() as current_time');
    
    // Si on arrive ici, la connexion fonctionne
    res.status(200).json({ 
      message: 'Connexion réussie !',
      time: result.rows[0].current_time,
      note: 'Vous pouvez maintenant écrire vos propres requêtes SQL.'
    });
  } catch (error) {
    console.error('Erreur de connexion :', error);
    res.status(500).json({ error: 'Échec de la connexion à la base' });
  }
}

//creation des apis pour acceder aux tables dont on a besoin 