import ExcelJS from "exceljs";

// ── Fetch interne vers une API Next.js ────────────────────────────────────────
async function fetchAPI(req, path) {
  const protocol = req.headers["x-forwarded-proto"] || "http";
  const host = req.headers.host;
  const res = await fetch(`${protocol}://${host}${path}`);
  if (!res.ok) throw new Error(`Erreur API ${path} : ${res.status}`);
  const json = await res.json();
  // Tableau direct → retourner tel quel
  if (Array.isArray(json)) return json;
  // { data: [] } ou { rows: [] } → extraire
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.rows)) return json.rows;
  return json;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // ── Appels parallèles vers TES APIs ──────────────────────────────────
    const [
      kpis,
      evolutionCollecte,   
      repartitionType,     
      distributionTaux,    
      evolutionTauxMoyen,  
      tournees,            
      heatmap,             
      containers,          
      zones,              
    ] = await Promise.all([
      fetchAPI(req, "/api/kpi"),
      fetchAPI(req, "/api/evolution-collecte"),
      fetchAPI(req, "/api/repartition-type"),
      fetchAPI(req, "/api/distribution-taux_pct"),
      fetchAPI(req, "/api/evolution-taux_moyen"),
      fetchAPI(req, "/api/tournee"),
      fetchAPI(req, "/api/heatmap-collecte"),
      fetchAPI(req, "/api/map/container"),
      fetchAPI(req, "/api/map/zone"),
    ]);

    // ── Dépivotage de evolutionCollecte ──────────────────────────────────
    // Format voulu pour Excel (une ligne par date × type) :
    //   [{ date: "01/2024", type_dechet: "Plastique", volume_m3: 12.5 }, ...]
    const evolutionCollecteFlat = evolutionCollecte.flatMap((row) => {
      const { date, ...types } = row;
      const dateLabel = date
        ? new Date(date).toLocaleDateString("fr-FR", { month: "2-digit", year: "numeric" })
        : "—";
      return Object.entries(types).map(([type_dechet, volume_m3]) => ({
        date: dateLabel,
        type_dechet,
        volume_m3: typeof volume_m3 === "number" ? volume_m3 : parseFloat(volume_m3) || 0,
      }));
    });

    // ── Workbook ──────────────────────────────────────────────────────────
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "ECOTRACK";
    workbook.created = new Date();

    // ── Helpers style ─────────────────────────────────────────────────────
    const applyHeaderStyle = (row) => {
      row.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16A34A" } };
        cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
        cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
        cell.border = { bottom: { style: "thin", color: { argb: "FFE2E8F0" } } };
      });
      row.height = 28;
    };

    const applyRowStyle = (row, index) => {
      const bg = index % 2 === 0 ? "FFF8FAFC" : "FFFFFFFF";
      row.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
        cell.alignment = { vertical: "middle", horizontal: "left" };
        cell.font = { size: 10, color: { argb: "FF1E293B" } };
      });
      row.height = 20;
    };

    const addSheet = (name, columns, rows) => {
      const sheet = workbook.addWorksheet(name, {
        properties: { tabColor: { argb: "FF16A34A" } },
        views: [{ state: "frozen", ySplit: 4 }],
      });

      // Titre
      const titleRow = sheet.addRow([`ECOTRACK — ${name}`]);
      titleRow.font = { bold: true, size: 13, color: { argb: "FF16A34A" } };
      titleRow.height = 32;
      sheet.mergeCells(`A1:${String.fromCharCode(64 + columns.length)}1`);

      // Sous-titre
      const dateRow = sheet.addRow([
        `Exporté le ${new Date().toLocaleString("fr-FR")} • ${rows.length} enregistrement(s)`,
      ]);
      dateRow.font = { italic: true, size: 9, color: { argb: "FF94A3B8" } };
      sheet.mergeCells(`A2:${String.fromCharCode(64 + columns.length)}2`);

      sheet.addRow([]);

      // Entêtes
      sheet.columns = columns.map((col) => ({ key: col.key, width: col.width || 18 }));
      applyHeaderStyle(sheet.addRow(columns.map((c) => c.header)));

      // Données
      rows.forEach((rowData, i) => {
        const values = columns.map((col) => {
          const val = rowData[col.key];
          if (typeof val === "boolean") return val ? "Oui" : "Non";
          if (typeof val === "string" && val.match(/^\d{4}-\d{2}-\d{2}T/))
            return new Date(val).toLocaleString("fr-FR");
          return val ?? "—";
        });
        applyRowStyle(sheet.addRow(values), i);
      });

      sheet.autoFilter = {
        from: { row: 4, column: 1 },
        to: { row: 4, column: columns.length },
      };
    };

    // ── Onglet 1 : KPIs (/api/kpi) ───────────────────────────────────────
    const kpiSheet = workbook.addWorksheet("KPIs_Résumé", {
      properties: { tabColor: { argb: "FF16A34A" } },
    });
    kpiSheet.addRow(["ECOTRACK — KPIs Résumé"]).font = {
      bold: true, size: 14, color: { argb: "FF16A34A" },
    };
    kpiSheet.addRow([`Exporté le ${new Date().toLocaleString("fr-FR")}`]).font = {
      italic: true, size: 9, color: { argb: "FF94A3B8" },
    };
    kpiSheet.addRow([]);
    const kpiData = Array.isArray(kpis) ? kpis[0] : kpis;
    [
      ["KPI",                        "Valeur",                          "Unité"       ],
      ["Distance totale parcourue",  kpiData?.total_distance_km,        "km"          ],
      ["CO₂ total émis",             kpiData?.total_co2_kg,             "kg"          ],
      ["Nb débordements",            kpiData?.total_overflows,          "occurrences" ],
      ["Conteneurs actifs",          kpiData?.total_containers,         "conteneurs"  ],
      ["Taux de débordement",        kpiData?.overflow_rate_pct,        "%"           ],
      ["Intensité carbone",          kpiData?.co2_intensity_kg_per_km,  "kg CO₂/km"  ],
    ].forEach((rowData, i) => {
      const row = kpiSheet.addRow(rowData);
      if (i === 0) applyHeaderStyle(row);
      else applyRowStyle(row, i);
    });
    kpiSheet.columns = [{ width: 30 }, { width: 20 }, { width: 20 }];

    // ── Onglet 2 : Évolution collecte — DÉPIVOTÉ (/api/evolution-collecte)
    // Format original pivoté → converti en lignes plates
    addSheet("Evolution_Volume", [
      { key: "date",        header: "Mois",         width: 14 },
      { key: "type_dechet", header: "Type déchet",  width: 22 },
      { key: "volume_m3",   header: "Volume (m³)",  width: 16 },
    ], evolutionCollecteFlat);

    // ── Onglet 3 : Répartition par type (/api/repartition-type) ──────────
    addSheet("Répartition_Type_Déchet", [
      { key: "name",      header: "Type de déchet", width: 24 },
      { key: "volume_m3", header: "Volume (m³)",    width: 16 },
    ], repartitionType);

    // ── Onglet 5 : Distribution taux (/api/distribution-taux_pct) ────────
    addSheet("Distribution_Taux_Remplissage", [
      { key: "label",            header: "Zone",           width: 24 },
      { key: "taux_remplissage", header: "Taux moyen (%)", width: 18 },
    ], distributionTaux);

    // ── Onglet 6 : Évolution taux moyen (/api/evolution-taux-moyen) ──────
    // Champs réels : date (string AAAA-MM-JJ), taux (number) — pas mois/taux_moyen
    addSheet("Evolution_Taux_Moyen", [
      { key: "date", header: "Date",           width: 16 },
      { key: "taux", header: "Taux moyen (%)", width: 18 },
    ], evolutionTauxMoyen);

    // ── Onglet 7 : Tournées (/api/tournee) ────────────────────────────────
    addSheet("Performance_Tournées", [
      { key: "nom",      header: "Tournée",       width: 18 },
      { key: "volume",   header: "Volume (m³)",   width: 16 },
      { key: "distance", header: "Distance (km)", width: 16 },
    ], tournees);

    // ── Onglet 8 : Heatmap (/api/heatmap-heure-jour) ─────────────────────
    // Format reçu : { matrix: number[][], xLabels: string[], yLabels: string[] }
    // On dépivote la matrice en lignes plates : une ligne par heure × jour
    const heatmapRaw = Array.isArray(heatmap) ? heatmap[0] : heatmap;
    const heatmapFlat = [];
    if (heatmapRaw?.matrix && heatmapRaw?.xLabels && heatmapRaw?.yLabels) {
      heatmapRaw.matrix.forEach((heureRow, heureIndex) => {
        heureRow.forEach((nbCollectes, jourIndex) => {
          heatmapFlat.push({
            heure:        heatmapRaw.yLabels[heureIndex] ?? `${heureIndex}h`,
            jour:         heatmapRaw.xLabels[jourIndex]  ?? String(jourIndex),
            nb_collectes: nbCollectes,
          });
        });
      });
    }
    addSheet("Heatmap_Jour_Heure", [
      { key: "jour",         header: "Jour",         width: 14 },
      { key: "heure",        header: "Heure",        width: 12 },
      { key: "nb_collectes", header: "Nb collectes", width: 14 },
    ], heatmapFlat);

    // ── Onglet 9 : Conteneurs carte (/api/map/container) ─────────────────
    addSheet("Conteneurs_Carte", [
      { key: "container_code",   header: "Conteneur",       width: 14 },
      { key: "zone_name",        header: "Zone",            width: 18 },
      { key: "code_type_dechet", header: "Type déchet",     width: 14 },
      { key: "capacity_l",       header: "Capacité (L)",    width: 14 },
      { key: "fill_level_pct",   header: "Taux rempl. (%)", width: 16 },
      { key: "is_overflow",      header: "Débordement",     width: 14 },
      { key: "battery_pct",      header: "Batterie (%)",    width: 13 },
      { key: "temperature",      header: "Temp. (°C)",      width: 12 },
      { key: "latitude",         header: "Latitude",        width: 14 },
      { key: "longitude",        header: "Longitude",       width: 14 },
      { key: "timestamp_mesure", header: "Dernière mesure", width: 20 },
    ], containers);

    // ── Onglet 10 : Zones (/api/map/zone) ────────────────────────────────
    addSheet("Stats_Zones", [
      { key: "zone_code",       header: "Code zone",        width: 12 },
      { key: "name",            header: "Zone",             width: 20 },
      { key: "population",      header: "Population",       width: 14 },
      { key: "area_km2",        header: "Surface (km²)",    width: 14 },
      { key: "nb_containers",   header: "Nb conteneurs",    width: 16 },
      { key: "taux_moyen_zone", header: "Taux moyen (%)",   width: 16 },
      { key: "nb_overflows",    header: "Débordements 24h", width: 18 },
    ], zones);

    // ── Envoi du fichier ──────────────────────────────────────────────────
    const filename = `ECOTRACK_Export_${new Date().toISOString().split("T")[0]}.xlsx`;
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error("[API /export/excel] Erreur :", error);
    return res.status(500).json({
      success: false,
      error: "Erreur génération Excel",
      detail: error.message,
    });
  }
}
