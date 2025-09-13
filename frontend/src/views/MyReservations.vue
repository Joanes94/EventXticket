<template>
  <div class="reservations-page">
    <h2>
      📑 Mes Réservations
      <span v-if="reservations.length > 0" class="badge">
        {{ reservations.length }}
      </span>
    </h2>

    <div v-if="reservations.length > 0" class="reservations-list">
      <div v-for="r in reservations" :key="r.id" class="reservation-card">
        <h3>{{ r.title }}</h3>
        <p><strong>Date :</strong> {{ formatDate(r.date_event) }}</p>
        <p><strong>Lieu :</strong> {{ r.location }}</p>
        <p><strong>Places réservées :</strong> {{ r.nombre_places }}</p>
        <p><strong>Paiement :</strong> {{ r.moyen_paiement }}</p>

        <a
          v-if="r.ticket_url"
          :href="`http://localhost:5000${r.ticket_url}`"
          target="_blank"
          class="btn download"
        >
          📄 Télécharger Ticket
        </a>
      </div>
    </div>

    <p v-else>❌ Aucune réservation trouvée.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import axios from "axios";

interface Reservation {
  id: number;
  event_id: number;
  nombre_places: number;
  moyen_paiement: string;
  title: string;
  date_event: string;
  location: string;
  ticket_url?: string;
}

const reservations = ref<Reservation[]>([]);

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString("fr-FR", {
    weekday: "long",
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
    const res = await axios.get("http://localhost:5000/api/reservations/mes-reservations", {
      headers: { Authorization: `Bearer ${token}` },
    });
    reservations.value = res.data;
  } catch (err) {
    console.error("Erreur lors du chargement des réservations :", err);
  }
});
</script>

<style scoped>
.reservations-page {
  padding: 20px;
}

h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  color: #2c3e50;
}

.badge {
  background: #27ae60;
  color: white;
  font-size: 14px;
  font-weight: bold;
  padding: 4px 10px;
  border-radius: 20px;
}

.reservations-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.reservation-card {
  background: #f7f9f4;
  border-radius: 10px;
  padding: 15px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.reservation-card h3 {
  margin-bottom: 10px;
  color: #27ae60;
}

.btn.download {
  margin-top: 10px;
  display: inline-block;
  background: #2980b9;
  color: white;
  padding: 8px 14px;
  border-radius: 6px;
  text-decoration: none;
  font-size: 14px;
}

.btn.download:hover {
  background: #21618c;
}
</style>
