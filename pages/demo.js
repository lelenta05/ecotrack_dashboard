// Import des composants React
import { useState, useSyncExternalStore } from 'react';
// Import des composants Recharts nécessaires
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// Données fictives pour les graphiques
const ventesData = [
  { mois: 'Jan', ventes: 4000, bénéfices: 2400 },
  { mois: 'Fév', ventes: 3000, bénéfices: 1398 },
  { mois: 'Mar', ventes: 2000, bénéfices: 9800 },
  { mois: 'Avr', ventes: 2780, bénéfices: 3908 },
  { mois: 'Mai', ventes: 1890, bénéfices: 4800 },
  { mois: 'Juin', ventes: 2390, bénéfices: 3800 },
];

const populationData = [
  { name: 'France', valeur: 67 },
  { name: 'Allemagne', valeur: 83 },
  { name: 'Italie', valeur: 60 },
  { name: 'Espagne', valeur: 47 },
  { name: 'Belgique', valeur: 11 },
];

const emissionsData = [
  { categorie: 'Transport', emissions: 120 },
  { categorie: 'Alimentation', emissions: 85 },
  { categorie: 'Énergie', emissions: 95 },
  { categorie: 'Déchets', emissions: 40 },
  { categorie: 'Achats', emissions: 65 },
];

// Couleurs pour le camembert
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AA00FF'];

const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useIsClient() {
  return useSyncExternalStore(subscribeToClient, getClientSnapshot, getServerSnapshot);
}

function ChartFrame({ mounted, children, style }) {
  return (
    <div style={{ height: 300, ...style }}>
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      ) : null}
    </div>
  );
}

export default function Demo() {
  // État pour éventuellement changer de type de graphique (pour montrer la réactivité)
  const [chartType, setChartType] = useState('bar');
  const mounted = useIsClient();

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <h1>📈 Démonstration de Recharts</h1>
      <p>Cette page utilise des données fictives pour explorer les capacités de Recharts.</p>

      {/* SECTION 1 : Graphique à barres simple */}
      <section style={{ marginTop: '3rem' }}>
        <h2>1. Graphique à barres simple</h2>
        <ChartFrame mounted={mounted}>
            <BarChart data={ventesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mois" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="ventes" fill="#8884d8" />
            </BarChart>
        </ChartFrame>
        <p><strong>Données :</strong> ventes mensuelles (exemple fictif).</p>
      </section>

      {/* SECTION 2 : Graphique à barres groupées (deux séries) */}
      <section style={{ marginTop: '3rem' }}>
        <h2>2. Graphique à barres groupées (ventes et bénéfices)</h2>
        <ChartFrame mounted={mounted}>
            <BarChart data={ventesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mois" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="ventes" fill="#8884d8" />
              <Bar dataKey="bénéfices" fill="#82ca9d" />
            </BarChart>
        </ChartFrame>
      </section>

      {/* SECTION 3 : Graphique en lignes */}
      <section style={{ marginTop: '3rem' }}>
        <h2>3. Graphique en lignes (évolution)</h2>
        <ChartFrame mounted={mounted}>
            <LineChart data={ventesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mois" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="ventes" stroke="#8884d8" activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="bénéfices" stroke="#82ca9d" />
            </LineChart>
        </ChartFrame>
      </section>

      {/* SECTION 4 : Camembert (PieChart) */}
      <section style={{ marginTop: '3rem' }}>
        <h2>4. Camembert (répartition)</h2>
        <ChartFrame mounted={mounted}>
            <PieChart>
              <Pie
                data={populationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={entry => entry.name}
                outerRadius={80}
                fill="#8884d8"
                dataKey="valeur"
              >
                {populationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
        </ChartFrame>
        <p>Population (en millions) - données fictives.</p>
      </section>

      {/* SECTION 5 : Graphique à barres pour données d'émissions (thématique EcoTrack) */}
      <section style={{ marginTop: '3rem' }}>
        <h2>5. Exemple thématique : émissions carbone par catégorie</h2>
        <ChartFrame mounted={mounted}>
            <BarChart data={emissionsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="categorie" />
              <YAxis label={{ value: 'kg CO₂e', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="emissions" fill="#FF8042" />
            </BarChart>
        </ChartFrame>
        <p>Ce graphique ressemble à ce que vous pourriez avoir avec vos vraies données.</p>
      </section>

      {/* SECTION 6 : Démonstration d'interactivité simple (changement de type) */}
      <section style={{ marginTop: '3rem' }}>
        <h2>6. Changer dynamiquement le type de graphique</h2>
        <div>
          <button onClick={() => setChartType('bar')}>Barres</button>
          <button onClick={() => setChartType('line')}>Lignes</button>
        </div>
        <ChartFrame mounted={mounted} style={{ marginTop: '1rem' }}>
            {chartType === 'bar' ? (
              <BarChart data={ventesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="ventes" fill="#8884d8" />
              </BarChart>
            ) : (
              <LineChart data={ventesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="ventes" stroke="#8884d8" />
              </LineChart>
            )}
        </ChartFrame>
        <p>Cliquez sur les boutons pour basculer entre barres et lignes.</p>
      </section>
    </div>
  );
}
