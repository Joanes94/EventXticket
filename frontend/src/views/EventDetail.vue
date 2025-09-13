<template>
  <div class="event-details" v-if="event">
    <div class="event-card">
      <!-- Image -->
      <img
        v-if="event.fichier"
        :src="`http://localhost:5000/uploads/events/${event.fichier}`"
        alt="Image de l'évènement"
        class="event-image"
      />

      <div class="event-content">
        <h2>{{ event.title }}</h2>
        <p><strong>Date :</strong> {{ formatDate(event.date_event) }}</p>
        <p><strong>Lieu :</strong> {{ event.location || "Non spécifié" }}</p>
        <p><strong>Prix :</strong> {{ event.prix_unitaire.toLocaleString() }} FCFA</p>
        <p><strong>Places :</strong> {{ event.available_places }} / {{ event.total_places }}</p>
        <p><strong>Description :</strong> {{ event.description || "Aucune description" }}</p>

        <!-- Formulaire de réservation -->
        <form class="reservation-form" @submit.prevent="handleReservation">
          <div>
            <label>Nombre de places</label>
            <input v-model.number="reservation.nombre_places" type="number" min="1" required />
          </div>

          <div>
            <label>Moyen de paiement</label>
            <select v-model="reservation.moyen_paiement" required>
              <option disabled value="">-- Choisir --</option>
              <option>Moov Money</option>
              <option>MTN Mobile Money</option>
              <option>Carte Bancaire</option>
              <option>Celtiis Cash</option>
              <option>Espèces</option>
            </select>
          </div>

          <button type="submit" class="btn reserve">Réserver</button>
          <router-link to="/home" class="btn back">⬅ Retour</router-link>
        </form>

        <!-- Message succès -->
        <div v-if="message" class="success-message">
          {{ message }}
          <br />
          <a v-if="ticketUrl" :href="`http://localhost:5000${ticketUrl}`" target="_blank">
            📄 Télécharger Ticket
          </a>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="loading">
    <p>⏳ Chargement de l'évènement...</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";

interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  date_event: string;
  prix_unitaire: number;
  fichier?: string;
  total_places: number;
  available_places: number;
}

const route = useRoute();
const event = ref<Event | null>(null);

const message = ref("");
const ticketUrl = ref("");

const reservation = ref({
  nombre_places: 1,
  moyen_paiement: "",
});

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

// Charger l'évènement
onMounted(async () => {
  try {
    const id = route.params.id;
    const res = await axios.get(`http://localhost:5000/api/events/${id}`);
    event.value = res.data;
  } catch (err) {
    console.error("Erreur lors du chargement de l'évènement :", err);
  }
});

// Envoyer réservation
const handleReservation = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Veuillez vous connecter pour réserver !");
      return;
    }

    const res = await axios.post(
      "http://localhost:5000/api/reservations",
      {
        event_id: event.value?.id,
        nombre_places: reservation.value.nombre_places,
        moyen_paiement: reservation.value.moyen_paiement,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    message.value = res.data.message;
    ticketUrl.value = res.data.ticket_url;
  } catch (err: any) {
    alert(err.response?.data?.message || "Erreur lors de la réservation ❌");
  }
};
</script>

<style scoped>
.event-details {
  display: flex;
  justify-content: center;
  padding: 30px;
}

.event-card {
  max-width: 800px;
  background: #e4e7d7;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.event-image {
  width: 100%;
  height: 300px;
  object-fit: cover;
}

.event-content {
  padding: 20px;
}

.event-content h2 {
  color: #27ae60;
  margin-bottom: 15px;
}

.event-content p {
  margin: 8px 0;
  font-size: 16px;
}

.reservation-form {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reservation-form input,
.reservation-form select {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.actions {
  margin-top: 20px;
  display: flex;
  gap: 15px;
}

.btn {
  padding: 10px 15px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  color: white;
  text-decoration: none;
}

.reserve {
  background: #27ae60;
}

.back {
  background: #7f8c8d;
}

.reserve:hover {
  background: #219150;
}

.back:hover {
  background: #5d6d70;
}

.success-message {
  margin-top: 20px;
  padding: 15px;
  background: #eafaf1;
  border: 1px solid #27ae60;
  border-radius: 6px;
  color: #27ae60;
}
</style>
