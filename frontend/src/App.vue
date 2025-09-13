<template>
  <div class="app-container">
    <!-- HEADER -->
    <header class="header">
      <div class="logo"> EventXticket</div>
      <nav class="nav">
        <router-link to="/home">Accueil</router-link>

        <!-- Utilisateur non connecté -->
        <template v-if="!token">
          <router-link to="/register">Inscription</router-link>
          <router-link to="/login">Connexion</router-link>
        </template>

        <!-- Utilisateur connecté -->
        <template v-else>
          <router-link v-if="role === 'admin'" to="/dashboard-admin">Dashboard Admin</router-link>
          <router-link v-else-if="role === 'organisateur'" to="/dashboard-organisateur">Dashboard Organisateur</router-link>
          <router-link to="/mon-profile">Profil</router-link>
          <a href="#" @click.prevent="logout">Déconnexion</a>
        </template>
      </nav>
    </header>

    <!-- CONTENU PRINCIPAL -->
    <main class="main">
      <router-view />
    </main>

    <!-- FOOTER -->
    <footer class="footer">
      <p>© 2025 Mon Application | Tous droits réservés.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const token = ref(localStorage.getItem("token"));
const role = ref(localStorage.getItem("role"));

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  token.value = null;
  role.value = null;
  router.push("/login");
};
</script>

<style scoped>
/* === CONTAINER GLOBAL === */
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* === HEADER === */
.header {
  background: #0d47a1;
  color: white;
  padding: 15px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-weight: bold;
  font-size: 1.2rem;
}

.nav {
  display: flex;
  gap: 20px;
}

.nav a,
.nav .router-link-active {
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.nav a:hover {
  color: #bbdefb;
}

/* === MAIN === */
.main {
  flex: 1;
  padding: 20px;
  background: #f5f6fa;
}

/* === FOOTER === */
.footer {
  background: #2c3e50;
  color: #ecf0f1;
  text-align: center;
  padding: 12px;
  font-size: 0.9rem;
}
</style>
