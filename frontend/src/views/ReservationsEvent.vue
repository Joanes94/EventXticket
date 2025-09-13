<template>
  <div class="reservations-page">
    <h2>📑 Réservations de l'évènement</h2>

    <div v-if="loading" class="loading">Chargement...</div>
    <div v-else>
      <table class="reservations-table" v-if="reservations.length > 0">
        <thead>
          <tr>
            <th>Évènement</th>
            <th>Nom</th>
            <th>Email</th>
            <th>Places réservées</th>
            <th>Montant payé</th>
            <th>Date réservation</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in reservations" :key="r.id">
            <td>{{ r.title }}</td>
            <td>{{ r.nom }} {{ r.prenoms }}</td>
            <td>{{ r.email }}</td>
            <td>{{ r.nombre_places || 0 }}</td>
            <td>{{ (r.montant_total || 0).toLocaleString() }} FCFA</td>
            <td>{{ formatDate(r.date_reservation) }}</td>
          </tr>
        </tbody>
      </table>

      <p v-else class="empty">Aucune réservation trouvée.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";

const route = useRoute();
const reservations = ref<any[]>([]);
const loading = ref(true);

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.get(
      `http://localhost:5000/api/reservations/organizer/event/${route.params.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    reservations.value = res.data;
  } catch (err) {
    console.error("Erreur lors du chargement des réservations :", err);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.reservations-page {
  max-width: 1000px;
  margin: auto;
  padding: 20px;
}

.loading {
  text-align: center;
  font-size: 18px;
}

.reservations-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.reservations-table th,
.reservations-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.reservations-table th {
  background: #27ae60;
  color: white;
}

.empty {
  text-align: center;
  margin-top: 20px;
  font-style: italic;
}
</style>
