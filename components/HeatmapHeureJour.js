"use client";

import { useEffect, useState } from "react";
import { ResponsiveHeatMap } from "@nivo/heatmap";

export default function HeatmapHeureJour() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/heatmap-heure-jour");
        if (!res.ok) throw new Error("Erreur API");

        const result = await res.json();
        const { matrix, xLabels, yLabels } = result;

        if (!matrix || !xLabels || !yLabels) {
          throw new Error("Format API invalide");
        }

        // id = jour (axe Y), x = heure (axe X)
        const transformed = xLabels.map((jour, jourIndex) => ({
          id: jour,
          data: yLabels.map((heure, heureIndex) => ({
            x: heure,
            y: matrix[heureIndex]?.[jourIndex] ?? 0,
          })),
        }));

        setData(transformed);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <p>Chargement de la heatmap...</p>;
  if (error) return <p style={{ color: "red" }}>Erreur : {error}</p>;

  return (
    <div style={{ height: 500 }}>
      <ResponsiveHeatMap
        data={data}
        margin={{ top: 50, right: 80, bottom: 30, left: 60 }}
        // Axe X = Heures (en haut)
        axisTop={{
          tickRotation: 0,
          legend: "Heure de la journée",
          legendPosition: "middle",
          legendOffset: -36,
        }}
        axisRight={null}
        axisBottom={null}
        // Axe Y = Jours
        axisLeft={{
          tickRotation: 0,
          legend: "Jour de la semaine",
          legendPosition: "middle",
          legendOffset: -45,
        }}
        //  Dégradé blanc → jaune → rouge
        colors={{
          type: "sequential",
          colors: ["#a8a5a5", "#ffffb2", "#fecc5c", "#fd8d3c", "#f03b20", "#bd0026"],
        }}
        emptyColor="#f5f5f5"
        // Masquer les labels dans les cellules (trop petites)
        label={false}
        animate={false}
        tooltip={({ cell }) => (
          <div
            style={{
              background: "white",
              padding: "8px 12px",
              border: "1px solid #ccc",
              borderRadius: 4,
              fontSize: 13,
            }}
          >
            <strong>{cell.serieId}</strong> à <strong>{cell.data.x}</strong>
            <br />
            {cell.data.y.toLocaleString()} collectes
          </div>
        )}
      />
    </div>
  );
}