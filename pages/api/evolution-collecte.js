import pool from "../api/lib/db";
import {
  DASHBOARD_END_DATE,
  DASHBOARD_MONTHS,
  DASHBOARD_START_DATE,
} from "../../lib/dashboardRange";

let cache = { data: null, ts: 0 };
const CACHE_TTL = 5 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  if (cache.data && Date.now() - cache.ts < CACHE_TTL) {
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    return res.status(200).json(cache.data);
  }

  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', c.collection_at::date), 'YYYY-MM-DD') AS mois,
        COALESCE(ct.name, 'Non défini') AS type_dechet,
        ROUND((SUM(NULLIF(c.qauntite_kg, '')::numeric) / 1000.0)::numeric, 2) AS volume_m3
      FROM transactions.collections c
      INNER JOIN transactions.containers cn
        ON cn.id_container = c.id_container
      LEFT JOIN transactions.container_types ct
        ON ct.id_container_type = cn.container_type
      WHERE c.collection_at::date >= $1::date
        AND c.collection_at::date < $2::date
      GROUP BY DATE_TRUNC('month', c.collection_at::date), ct.name
      ORDER BY mois ASC, type_dechet ASC;
    `, [DASHBOARD_START_DATE, DASHBOARD_END_DATE]);

    const grouped = Object.fromEntries(
      DASHBOARD_MONTHS.map(month => [month, { date: month }])
    );
    const types = new Set();

    result.rows.forEach(row => {
      const monthKey = row.mois;
      types.add(row.type_dechet);

      if (!grouped[monthKey]) grouped[monthKey] = { date: monthKey };
      grouped[monthKey][row.type_dechet] = parseFloat(row.volume_m3) || 0;
    });

    const formattedData = DASHBOARD_MONTHS.map(month => {
      const row = grouped[month] || { date: month };
      types.forEach(type => {
        if (row[type] == null) row[type] = 0;
      });
      return row;
    });

    cache = { data: formattedData, ts: Date.now() };

    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).json(formattedData);
  } catch (error) {
    console.error('Erreur API evolution-collecte:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}
