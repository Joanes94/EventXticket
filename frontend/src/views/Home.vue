<template>
  <div class="home">
    <!-- Header -->
    <div class="header">
      <h2 class="title">🎉 Liste des évènements</h2>
      <router-link to="/mes-reservations" class="btn reservations">
        📑 Mes réservations
      </router-link>
    </div>

    <!-- 🔍 Barre de recherche -->
    <div class="search-bar">
      <input v-model="search.title" type="text" placeholder="Rechercher par titre..." />
      <input v-model="search.date" type="date" />
      <input v-model="search.prix" type="number" placeholder="Prix max" />
      <button @click="searchEvents" class="btn search-btn">🔍 Rechercher</button>
      <button @click="fetchEvents" class="btn reset-btn">♻️ Réinitialiser</button>
    </div>

    <!-- Résultats -->
    <div class="events-grid">
      <div v-for="event in events" :key="event.id" class="event-card">
        <!-- Image -->
        <img
          v-if="event.fichier"
          :src="`http://localhost:5000/uploads/events/${event.fichier}`"
          alt="Image de l'évènement"
          class="event-img"
        />
        <div class="event-content">
          <h3>{{ event.title }}</h3>
          <p><strong>Date :</strong> {{ formatDate(event.date_event) }}</p>
          <p><strong>Prix :</strong> {{ event.prix_unitaire.toLocaleString() }} FCFA</p>
          <div class="actions">
            <router-link :to="`/event/${event.id}`" class="btn details">
              Voir détails
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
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
  organizer_nom?: string;
  organizer_prenoms?: string;
}

const events = ref<Event[]>([]);

const search = ref({
  title: "",
  date: "",
  prix: ""
});

// Format date/heure
const formatDate = (dateStr: string) => {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateStr).toLocaleDateString("fr-FR", options);
};

// Récupérer tous les événements
const fetchEvents = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/events");
    events.value = res.data;
  } catch (err) {
    console.error("Erreur de chargement des événements :", err);
  }
};

// Rechercher événements
const searchEvents = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/events/search", {
      params: search.value
    });
    events.value = res.data;
  } catch (err) {
    console.error("Erreur de recherche :", err);
  }
};

onMounted(fetchEvents);
</script>

<style scoped>
.home {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.title {
  font-size: 24px;
  color: #2c3e50;
}

/* 🔍 Barre de recherche */
.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.search-bar input {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
  flex: 1;
}

.search-btn {
  background: #2980b9;
}

.search-btn:hover {
  background: #1f6391;
}

.reset-btn {
  background: #e67e22;
}

.reset-btn:hover {
  background: #ca6512;
}

.reservations {
  background: #27ae60;
  color: white;
  padding: 8px 14px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: bold;
  font-size: 14px;
}

.reservations:hover {
  background: #219150;
}

.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.event-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s;
}

.event-card:hover {
  transform: translateY(-5px);
}

.event-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.event-content {
  padding: 15px;
  text-align: left;
}

.event-content h3 {
  margin: 0 0 10px;
  color: #27ae60;
}

.actions {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}

.btn {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  text-decoration: none;
  color: white;
  font-weight: bold;
  font-size: 14px;
}

.details {
  background: #2980b9;
}

.details:hover {
  background: #1f6391;
}
</style>
