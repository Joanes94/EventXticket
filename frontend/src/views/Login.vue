<template>
  <div class="login-page">
    <div class="form-container">
      <h2>Connexion</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <input v-model="form.email" type="email" placeholder="Email" required />
        </div>

        <div class="form-group">
          <input
            v-model="form.mot_de_passe"
            type="password"
            placeholder="Mot de passe"
            required
          />
        </div>

        <button type="submit">Se connecter</button>
      </form>
      <p class="redirect">
        Pas encore inscrit ?
        <router-link to="/register">Créer un compte</router-link>
      </p>

      <!-- Lien mot de passe oublié -->
      <p class="forgot-password">
        <router-link to="/forgot-password">Mot de passe oublié❓ </router-link>
      </p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();

const form = reactive({
  email: "",
  mot_de_passe: "",
});

const handleLogin = async () => {
  try {
    const res = await axios.post("http://localhost:5000/api/auth/login", form);

    // ✅ On suppose que ton backend renvoie { token, user: { id, email, role } }
    const { token, user } = res.data;

    // Stockage local
    localStorage.setItem("token", token);
    localStorage.setItem("role", user.role);
    localStorage.setItem("email", user.email);

    alert("Connexion réussie ✅");

    // Redirection en fonction du rôle
    if (user.role === "client") {
      router.push("/home");
    } else if (user.role === "organisateur") {
      router.push("/dashboard-organisateur");
      
    } else if (user.role === "admin") {
      router.push("/dashboard-admin");
    } else {
      // par défaut => page d'accueil
      router.push("/home");
    }
  } catch (err: any) {
    alert(err.response?.data?.message || "Erreur lors de la connexion ❌");
  }
};
</script>

<style scoped>
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #27ae60; /* fond vert */
}

.form-container {
  background: #fff;
  padding: 30px;
  border-radius: 10px;
  width: 400px;
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
}

h2 {
  text-align: center;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

button {
  width: 100%;
  padding: 12px;
  background: #27ae60;
  color: white;
  font-weight: bold;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

button:hover {
  background: #219150;
}

.redirect,
.forgot-password {
  text-align: center;
  margin-top: 15px;
}
</style>
