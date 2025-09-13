<template>
  <div class="reservations-page">
    <h2 class="page-title">📑 Réservations de l'évènement (Admin)</h2>

    <div v-if="loading" class="loading">Chargement...</div>

    <div v-else>
      <table v-if="reservations.length > 0" class="reservations-table">
        <thead>
          <tr>
            <th>👤 Nom</th>
            <th>📧 Email</th>
            <th>🎟️ Places</th>
            <th>💰 Montant payé</th>
            <th>⏰ Date réservation</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in reservations" :key="r.id">
            <td>{{ r.nom }} {{ r.prenoms }}</td>
            <td>{{ r.email }}</td>
            <td class="text-center">{{ r.nombre_places }}</td>
            <td class="text-right">{{ r.montant_total.toLocaleString() }} FCFA</td>
            <td>{{ formatDate(r.date_reservation) }}</td>
          </tr>
        </tbody>
      </table>

      <p v-else class="empty">⚠️ Aucune réservation trouvée.</p>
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

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.get(
      `http://localhost:5000/api/reservations/admin/event/${route.params.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    reservations.value = res.data;
  } catch (err) {
    console.error("Erreur chargement réservations admin :", err);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.reservations-page {
  padding: 20px;
  background: #f9fafb;
  min-height: 100vh;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.page-title {
  font-size: 1.6rem;
  font-weight: bold;
  margin-bottom: 20px;
  color: #1f2937;
}

.loading {
  text-align: center;
  padding: 20px;
  font-size: 1.2rem;
  color: #2563eb;
}

.reservations-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.08);
}

.reservations-table th,
.reservations-table td {
  padding: 14px 16px;
  text-align: left;
  font-size: 0.95rem;
}

.reservations-table th {
  background: #2563eb;
  color: white;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.reservations-table tbody tr {
  transition: background 0.2s ease;
}

.reservations-table tbody tr:nth-child(even) {
  background: #f3f4f6;
}

.reservations-table tbody tr:hover {
  background: #e0e7ff;
}

.text-center {
  text-align: center;
}

.text-right {
  text-align: right;
  font-weight: 600;
  color: #059669;
}

.empty {
  text-align: center;
  margin-top: 20px;
  font-size: 1.1rem;
  color: #6b7280;
}
</style>
