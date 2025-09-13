<template>
  <div class="admin-layout">
    <aside class="sidebar">
      <div class="brand">
        <h1>Admin</h1>
      </div>

      <nav class="nav">
        <button :class="{active: tab === 'overview'}" @click="tab = 'overview'">Overview</button>
        <button :class="{active: tab === 'users'}" @click="tab = 'users'">Utilisateurs</button>
        <button :class="{active: tab === 'events'}" @click="tab = 'events'">Évènements</button>
      </nav>

      <div class="sidebar-footer">
        <button class="btn-logout" @click="logout">Se déconnecter</button>
      </div>
    </aside>

    <main class="main">
      <header class="main-header">
        <h2 v-if="tab === 'overview'">Tableau de bord — Vue d'ensemble</h2>
        <h2 v-else-if="tab === 'users'">Gestion des utilisateurs</h2>
        <h2 v-else>Gestion des évènements</h2>
        <div class="header-actions">
          <button @click="refreshAll" title="Rafraîchir">↻ Rafraîchir</button>
        </div>
      </header>

      <section class="content">
        <div v-if="loading" class="center">Chargement...</div>

        <!-- OVERVIEW -->
        <div v-if="!loading && tab === 'overview'">
          <div class="cards">
            <div class="card">
              <div class="card-title">Utilisateurs</div>
              <div class="card-value">{{ stats.total_users }}</div>
            </div>

            <div class="card">
              <div class="card-title">Évènements</div>
              <div class="card-value">{{ stats.total_events }}</div>
            </div>

            <div class="card">
              <div class="card-title">Réservations</div>
              <div class="card-value">{{ stats.total_reservations }}</div>
            </div>

            <div class="card">
              <div class="card-title">Revenus (FCFA)</div>
              <div class="card-value">{{ stats.total_revenue.toLocaleString() }}</div>
            </div>
          </div>

          <div class="chart-container">
            <v-chart :option="reservationsChartOption" autoresize style="height:320px;" />
          </div>
        </div>

        <!-- USERS -->
        <div v-if="!loading && tab === 'users'">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Inscrit le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in users" :key="u.id">
                  <td>{{ u.id }}</td>
                  <td>{{ u.nom }} {{ u.prenoms }}</td>
                  <td>{{ u.email }}</td>
                  <td>
                    <select v-model="u.role" @change="changeUserRole(u)">
                      <option value="client">client</option>
                      <option value="organisateur">organisateur</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{{ formatDate(u.created_at) }}</td>
                  <td>
                    <button class="btn danger" @click="deleteUser(u.id)">Supprimer</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- EVENTS -->
        <div v-if="!loading && tab === 'events'">
          <div class="events-header">
            <router-link to="/organisateur/add-event" class="btn primary">➕ Ajouter un évènement</router-link>
          </div>

          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Titre</th>
                  <th>Date</th>
                  <th>Lieu</th>
                  <th>Prix</th>
                  <th>Places</th>
                  <th>Organisateur</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ev in events" :key="ev.id">
                  <td>{{ ev.id }}</td>
                  <td>{{ ev.title }}</td>
                  <td>{{ formatDate(ev.date_event) }}</td>
                  <td>{{ ev.location || '—' }}</td>
                  <td>{{ ev.prix_unitaire?.toLocaleString() }} FCFA</td>
                  <td>{{ ev.available_places }} / {{ ev.total_places }}</td>
                  <td>{{ ev.organizer_nom || ev.organizer_email || '—' }}</td>
                  <td class="actions-col">
                    <router-link :to="`/reservations/admin/event/${ev.id}`" class="btn">✏️</router-link>
                    <button class="btn danger" @click="deleteEvent(ev.id)">❌</button>
                    <router-link :to="`/reservations/admin/event/${ev.id}`" class="btn">📑</router-link>
                  </td>
                </tr>
              </tbody>
            </table>

            <p v-if="events.length === 0" class="empty">Aucun évènement trouvé.</p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import axios from "axios";

/* ECharts / vue-echarts setup */
import VChart from "vue-echarts";
import { use as echartsUse } from "echarts/core";
import { LineChart } from "echarts/charts";
import { TitleComponent, TooltipComponent, GridComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";

echartsUse([LineChart, TitleComponent, TooltipComponent, GridComponent, LegendComponent, CanvasRenderer]);

// state
const tab = ref<"overview" | "users" | "events">("overview");
const loading = ref(true);

const stats = ref({
  total_users: 0,
  total_events: 0,
  total_reservations: 0,
  total_revenue: 0,
  reservations_evolution: [] as Array<{ jour: string; total_reservations: number }>,
});

const users = ref<any[]>([]);
const events = ref<any[]>([]);

// token & headers
const token = localStorage.getItem("token") || "";
const headers = computed(() => ({ Authorization: `Bearer ${token}` }));

// helper date formatter
const formatDate = (d: string | null) => {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return d;
  }
};

// fetch all needed data
const fetchStats = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/stats/globales", { headers: headers.value });

    stats.value = {
      total_users: res.data.total_users ?? 0,
      total_events: res.data.total_events ?? 0,
      total_reservations: res.data.total_reservations ?? 0,
      total_revenue: Number(res.data.total_revenue) || 0, // conversion en nombre
      reservations_evolution: (res.data.reservations_evolution || []).map((r: any) => ({
        jour: new Date(r.jour).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
        total_reservations: r.total_reservations,
      })),
    };
  } catch (err) {
    console.error("fetchStats error", err);
  }
};

const fetchUsers = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/auth/admin/users", { headers: headers.value });
    users.value = res.data;
  } catch (err) {
    console.error("fetchUsers error", err);
  }
};

const fetchEvents = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/events", { headers: headers.value });
    events.value = res.data;
  } catch (err) {
    console.error("fetchEvents error", err);
  }
};



const refreshAll = async () => {
  loading.value = true;
  await Promise.all([fetchStats(), fetchUsers(), fetchEvents()]);
  loading.value = false;
};

onMounted(async () => {
  await refreshAll();
});

// CHART: computed options based on stats.reservations_evolution
const reservationsChartOption = computed<EChartsOption>(() => {
  const evo = stats.value.reservations_evolution || [];
  const labels = evo.map((r: any) => r.jour);
  const data = evo.map((r: any) => r.total_reservations);
  return {
    title: { text: "Évolution des réservations", left: "center" },
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: labels },
    yAxis: { type: "value" },
    grid: { left: 50, right: 20, bottom: 40, top: 60 },
    series: [
      {
        name: "Réservations",
        type: "line",
        smooth: true,
        data,
        areaStyle: { opacity: 0.2 },
        lineStyle: { width: 3 },
      },
    ],
  };
});

// actions
const changeUserRole = async (user: any) => {
  try {
    await axios.put(`http://localhost:5000/api/auth/admin/users/${user.id}`, { role: user.role }, { headers: headers.value });
    alert("Rôle mis à jour ✅");
    await fetchUsers();
  } catch (err) {
    console.error("changeUserRole error", err);
    alert("Impossible de changer le rôle ❌");
  }
};

const deleteUser = async (id: number) => {
  if (!confirm("⚠️ Supprimer cet utilisateur ?")) return;
  try {
    await axios.delete(`http://localhost:5000/api/auth/admin/users/${id}`, { headers: headers.value });
    users.value = users.value.filter((u) => u.id !== id);
    alert("Utilisateur supprimé ✅");
  } catch (err) {
    console.error("deleteUser error", err);
    alert("Impossible de supprimer ❌");
  }
};

const deleteEvent = async (id: number) => {
  if (!confirm("⚠️ Supprimer cet évènement ?")) return;
  try {
    await axios.delete(`http://localhost:5000/api/events/${id}`, { headers: headers.value });
    events.value = events.value.filter((e) => e.id !== id);
    alert("Évènement supprimé ✅");
    await fetchStats(); // rafraîchir stats
  } catch (err) {
    console.error("deleteEvent error", err);
    alert("Impossible de supprimer l'évènement ❌");
  }
};

const logout = () => {
  localStorage.removeItem("token");
  window.location.href = "/login";
};
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
  background: #f3f5f7;
}

/* SIDEBAR */
.sidebar {
  width: 220px;
  background: linear-gradient(180deg,#0f1724,#1b2430);
  color: #fff;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.brand h1 {
  font-size: 18px;
  margin: 0 0 20px;
  color: #fff;
}

.nav button {
  display: block;
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  color: #cbd5e1;
  padding: 10px 12px;
  margin-bottom: 6px;
  border-radius: 6px;
  cursor: pointer;
}
.nav button.active,
.nav button:hover {
  background: rgba(255,255,255,0.06);
  color: #fff;
}

/* Main */
.main {
  flex: 1;
  padding: 20px 28px;
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.header-actions button {
  background: #fff;
  border: 1px solid #e6e9ee;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
}

/* Cards */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(180px,1fr));
  gap: 16px;
  margin-bottom: 18px;
}
.card {
  background: #fff;
  padding: 18px;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgba(20,24,28,0.06);
}
.card-title { color: #8b94a6; font-size: 13px; }
.card-value { font-size: 22px; font-weight: 700; margin-top: 8px; color: #111827; }

/* Chart */
.chart-container {
  background: #fff;
  padding: 14px;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgba(20,24,28,0.06);
  margin-bottom: 24px;
}

/* Tables */
.table-wrap {
  background: #fff;
  padding: 12px;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgba(20,24,28,0.06);
}

.table {
  width: 100%;
  border-collapse: collapse;
}
.table th, .table td {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f3f5;
  text-align: left;
  font-size: 14px;
}
.table th {
  background: transparent;
  color: #4b5563;
}
.actions-col { display:flex; gap:6px; align-items:center; }

/* Buttons */
.btn { padding:6px 10px; border-radius:6px; border:none; cursor:pointer; background:#22c55e; color:white; text-decoration:none; }
.btn.primary { background:#2563eb; }
.btn.danger { background:#ef4444; color:white; border:none; }
.btn-logout { background: transparent; color: #fff; border: 1px solid rgba(255,255,255,0.06); padding:8px; border-radius:6px; cursor:pointer; width:100%; }

/* small */
.center { text-align:center; padding:40px; color:#6b7280; }
.empty { padding: 12px; color: #6b7280; text-align:center; }
</style>
