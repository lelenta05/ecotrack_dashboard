//importation de nos components
import EvolutionCollecte from '@/components/EvolutionCollecte';
import RepartitionDonut from '@/components/RepartitionType';
import CollectesParZoneBar from '@/components/CollecteZone';
import DistributionTaux from '@/components/DistributionTaux';
import EvolutionTauxMoyen from '@/components/EvolutionTauxMoyen';
import Tournee from '@/components/Tournee';
import Heatmap from '@/components/HeatmapHeureJour';
export default function Dashboard() {

  return(
     <div style={{ padding: '2rem' }}>
      <h1> EcoTrack - Tableau de bord</h1>''      
      <section style={{ marginBottom: '3rem' }}>
        <h2>Évolution des volumes  </h2>
        <EvolutionCollecte />
      </section>

      <section style={{ marginTop: '2rem' }}>
        <h2>Répartition par type de déchet</h2>
        <RepartitionDonut />
      </section>

      <section style={{ marginTop: '2rem' }}>
        <h2>Collectes par zone </h2>
        <CollectesParZoneBar />
      </section>

      <section style={{ marginTop: '2rem' }}>
        <h2>Distribution taux remplissage</h2>
        <DistributionTaux />
      </section>
    
      <section style={{marginTop: '2rm'}}>
        <h2>Évolution taux moyen</h2>
        <EvolutionTauxMoyen />
      </section>

      <section style={{marginTop: '2rm'}}>
        <h2>Performance tournées</h2>
        <Tournee />
      </section>
      
      <section style={{marginTop: '2rm'}}>
        <h2>Heatmap : Collectes par jour et heure</h2>
        <Heatmap />
      </section>

    </div>  
  );
}