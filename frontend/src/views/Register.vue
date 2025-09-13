<template>
  <div class="register-page">
    <div class="form-container">
      <h2>Inscription</h2>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>Nom</label>
          <input v-model="form.nom" type="text" required />
        </div>

        <div class="form-group">
          <label>Prénoms</label>
          <input v-model="form.prenoms" type="text" required />
        </div>

        <div class="form-group">
          <label>E-mail</label>
          <input v-model="form.email" type="email" required />
        </div>

        <div class="form-group">
          <label>Sexe</label>
          <select v-model="form.sexe" required>
            <option disabled value="">-- Sexe --</option>
            <option>M</option>
            <option>F</option>
            <option>A</option>
          </select>
        </div>

        <div class="form-group">
          <label>Âge</label>
          <input v-model="form.age" type="number" min="1" required />
        </div>

        <div class="form-group">
          <label>Téléphone</label>
          <input v-model="form.telephone" type="text" required />
        </div>

        <div class="form-group">
          <label>Mot de passe</label>
          <input v-model="form.mot_de_passe" type="password" required />
        </div>

        <div class="form-group">
          <label>Confirmer le mot de passe</label>
          <input v-model="form.mot_de_passe_confirme" type="password" required />
        </div>

        <button type="submit">S'inscrire</button>
      </form>

      <!-- Messages de feedback -->
      <p v-if="message" :class="['feedback', isError ? 'error' : 'success']">
        {{ message }}
      </p>

      <p class="redirect">
        Déjà inscrit ? <router-link to="/login">Se connecter</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();

const form = reactive({
  nom: "",
  prenoms: "", // ✅ correspond bien à la BDD
  email: "",
  sexe: "",
  age: "",
  telephone: "",
  mot_de_passe: "",
  mot_de_passe_confirme: "",
});

const message = ref("");
const isError = ref(false);

const handleRegister = async () => {
  try {
    const res = await axios.post("http://localhost:5000/api/auth/register", form);

    message.value = res.data.message || "Inscription réussie 🎉";
    isError.value = false;

    // ✅ Redirection vers /login après 1,5s
    setTimeout(() => {
      router.push("/login");
    }, 1500);
  } catch (err: any) {
    message.value = err.response?.data?.message || "Erreur lors de l'inscription ❌";
    isError.value = true;
  }
};
</script>

<style scoped>
.register-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #27ae60;
  padding: 20px;
  box-sizing: border-box;
}

.form-container {
  background: #fff;
  padding: 30px;
  border-radius: 10px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0px 4px 8px rgba(0,0,0,0.2);
}

h2 {
  text-align: center;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
  text-align: left;
}

.form-group label {
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input,
.form-group select {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  width: 100%;
  box-sizing: border-box;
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

.feedback {
  text-align: center;
  margin-top: 10px;
  font-weight: bold;
}

.feedback.success {
  color: green;
}

.feedback.error {
  color: red;
}

.redirect {
  text-align: center;
  margin-top: 15px;
}
</style>
