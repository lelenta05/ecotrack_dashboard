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
        EXTRACT(dow FROM timestamp_mesure) AS jour, 
        EXTRACT(hour FROM timestamp_mesure) AS heure,
        COUNT(*) AS nb_collectes
      FROM analytics.fait_mesures
      WHERE timestamp_mesure IS NOT NULL
      GROUP BY jour, heure
      ORDER BY jour, heure;
    ` ;
    const result =  await pool.query(query);
    // Créer une matrice 24(heures)x7(jours) initialisée à 0
    const matrix = Array.from({ length: 24 }, () => Array(7).fill(0));
     // Remplir la matrice
    result.rows.forEach(row => {
      const jour = parseInt(row.jour);   // 0-6
      const heure = parseInt(row.heure); // 0-23
      matrix[heure][jour] = parseInt(row.nb_collectes) || 0;
    });

    // Réorganiser les colonnes pour avoir Lundi en premier (index 1) jusqu'à Dimanche (index 0)
    // On veut l'ordre : [Lun, Mar, Mer, Jeu, Ven, Sam, Dim]
    const reorderedMatrix = matrix.map(heureRow => {
      const newRow = [];
      // Lundi (1) à Samedi (6)
      for (let j = 1; j <= 6; j++) newRow.push(heureRow[j]);
      // Dimanche (0)
      newRow.push(heureRow[0]);
      return newRow;
    });

    res.status(200).json({
      matrix: reorderedMatrix,
      xLabels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      yLabels: Array.from({ length: 24 }, (_, i) => `${i}h`),
    });
  } catch (error) {
    console.error('Erreur DB:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}
