<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <h1>📊 Tableau de bord Organisateur</h1>
      <router-link to="/organisateur/add-event" class="btn add">➕ Ajouter un évènement</router-link>
    </header>

    <!-- Liste des évènements -->
    <section class="events-section">
      <h2>🎫 Mes évènements</h2>
      <div v-if="events.length === 0" class="no-events">
        Aucun évènement trouvé. Cliquez sur ➕ pour en ajouter.
      </div>

      <div v-else class="event-list">
        <div v-for="event in events" :key="event.id" class="event-card">
          <div class="event-info">
            <h3>{{ event.title }}</h3>
            <p><b>Date :</b> {{ formatDate(event.date_event) }}</p>
            <p><b>Lieu :</b> {{ event.location || "Non spécifié" }}</p>
            <p><b>Places :</b> {{ event.available_places }}/{{ event.total_places }}</p>
            <p><b>Prix :</b> {{ event.prix_unitaire }} FCFA</p>
          </div>

          <!-- Actions -->
          <div class="event-actions">
            <router-link :to="`/organisateur/stats/${event.id}`" class="btn stats">
                      📊 Statistiques
            </router-link>

            <router-link :to="`/organisateur/reservations/${event.id}`" class="btn stats">
                      📑 Les réservations
            </router-link>
            
            <router-link :to="`/organisateur/edit-event/${event.id}`" class="btn edit">✏️ Modifier</router-link>
            <button @click="deleteEvent(event.id)" class="btn delete">❌ Supprimer</button>
          </div>

          <!-- Stats -->
          <div v-if="selectedStats && selectedEventId === event.id" class="event-stats">
            <h4>📈 Statistiques de l’évènement</h4>
            <p><b>Total billets :</b> {{ selectedStats.total_billets }}</p>
            <p><b>Total participants :</b> {{ selectedStats.total_participants }}</p>
            <p><b>Revenus générés :</b> {{ selectedStats.revenus }} FCFA</p>

            <div class="chart">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart :data="selectedStats.evolution">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="jour" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="total_reservations" stroke="#27ae60" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const router = useRouter();
const events = ref<any[]>([]);
const selectedStats = ref<any | null>(null);
const selectedEventId = ref<number | null>(null);

const token = localStorage.getItem("token");

// Charger les évènements de l’organisateur
const fetchEvents = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/events/", {
      headers: { Authorization: `Bearer ${token}` },
    });
    events.value = res.data;
  } catch (err) {
    console.error("Erreur fetch events :", err);
  }
};

// Charger stats d’un évènement
const fetchStats = async (eventId: number) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/stats/event/${eventId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    selectedStats.value = res.data.stats_event;
    selectedEventId.value = eventId;
  } catch (err) {
    console.error("Erreur fetch stats :", err);
  }
};

// Supprimer évènement
const deleteEvent = async (id: number) => {
  if (!confirm("Voulez-vous vraiment supprimer cet évènement ?")) return;
  try {
    await axios.delete(`http://localhost:5000/api/events/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    events.value = events.value.filter(e => e.id !== id);
  } catch (err) {
    console.error("Erreur suppression :", err);
  }
};

// Format date lisible
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString("fr-FR");
};

onMounted(fetchEvents);
</script>

<style scoped>
.dashboard {
  padding: 25px;
  background: #f4f6f8;
  min-height: 100vh;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.btn {
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  text-decoration: none;
  border: none;
  color: white;
}

.add {
  background: #27ae60;
}
.add:hover {
  background: #219150;
}

.edit {
  background: #2980b9;
}
.edit:hover {
  background: #21618c;
}

.delete {
  background: #e74c3c;
}
.delete:hover {
  background: #c0392b;
}

.stats {
  background: #8e44ad;
}
.stats:hover {
  background: #6c3483;
}

.events-section {
  margin-top: 20px;
}

.event-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.event-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.event-info {
  margin-bottom: 10px;
}

.event-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.event-stats {
  margin-top: 15px;
  background: #fdfdfd;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.chart {
  margin-top: 15px;
  width: 100%;
  height: 200px;
}
</style>
