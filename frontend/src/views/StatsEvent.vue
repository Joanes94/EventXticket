<template>
  <div class="stats-page">
    <h2>📊 Statistiques de l'évènement</h2>

    <div v-if="loading" class="loading">Chargement...</div>
    <div v-else>
      <!-- Statistiques globales -->
      <div class="stats-cards">
        <div class="card">
          <h3>🎟️ Billets vendus</h3>
          <p>{{ stats.total_billets }}</p>
        </div>
        <div class="card">
          <h3>👥 Participants</h3>
          <p>{{ stats.total_participants }}</p>
        </div>
        <div class="card">
          <h3>💰 Revenus</h3>
          <p>{{ stats.revenus.toLocaleString() }} FCFA</p>
        </div>
      </div>

      <!-- Graphique évolution -->
      <div class="chart-section">
        <h3>📈 Évolution des réservations</h3>
        <v-chart class="chart" :option="chartOptions" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";

// Importer vue-echarts et echarts
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { LineChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from "echarts/components";

use([CanvasRenderer, LineChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent]);

const route = useRoute();
const stats = ref<any>({});
const loading = ref(true);

// Graphique
const chartOptions = ref({});

onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.get(
      `http://localhost:5000/api/stats/event/${route.params.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    stats.value = res.data.stats_event;

    // Construire le graphique
    chartOptions.value = {
      tooltip: { trigger: "axis" },
      xAxis: {
        type: "category",
        data: stats.value.evolution.map((e: any) => e.jour),
      },
      yAxis: {
        type: "value",
      },
      series: [
        {
          name: "Réservations",
          type: "line",
          smooth: true,
          data: stats.value.evolution.map((e: any) => e.total_reservations),
          lineStyle: { color: "#27ae60" },
          itemStyle: { color: "#27ae60" },
        },
      ],
    };

    loading.value = false;
  } catch (err) {
    console.error("Erreur chargement stats :", err);
    loading.value = false;
  }
});
</script>

<style scoped>
.stats-page {
  max-width: 900px;
  margin: auto;
  padding: 20px;
}

.loading {
  text-align: center;
  font-size: 18px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.card h3 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.card p {
  font-size: 20px;
  font-weight: bold;
  color: #27ae60;
}

.chart-section {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.chart {
  width: 100%;
  height: 400px;
}
</style>
