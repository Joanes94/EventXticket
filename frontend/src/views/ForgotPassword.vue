<template>
  <div class="forgot-page">
    <div class="card">
      <h2>📧 Mot de passe oublié</h2>
      <p class="subtitle">
        Entrez votre adresse email et recevez un lien de réinitialisation.
      </p>

      <form @submit.prevent="sendResetLink" class="forgot-form">
        <div class="form-group">
          <label>Email :</label>
          <input v-model="email" type="email" placeholder="exemple@mail.com" required />
        </div>

        <button type="submit" class="btn">📩 Envoyer le lien</button>
      </form>

      <p v-if="message" class="message">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import axios from "axios";

const email = ref("");
const message = ref("");

const sendResetLink = async () => {
  try {
    const res = await axios.post("http://localhost:5000/api/auth/forgot-password", {
      email: email.value,
    });
    message.value = res.data.message;
  } catch (err: any) {
    message.value = err.response?.data?.message || "❌ Erreur lors de l'envoi.";
  }
};
</script>

<style scoped>
.forgot-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #2980b9, #6dd5fa, #ffffff);
}

.card {
  background: #fff;
  padding: 30px 25px;
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  text-align: center;
  width: 100%;
  max-width: 420px;
}

.card h2 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.subtitle {
  font-size: 14px;
  color: #7f8c8d;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
  text-align: left;
}

.form-group label {
  font-weight: bold;
  margin-bottom: 5px;
  display: block;
  color: #34495e;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ccc;
  transition: border-color 0.3s;
}

.form-group input:focus {
  border-color: #2980b9;
  outline: none;
}

.btn {
  width: 100%;
  background: #2980b9;
  color: #fff;
  font-weight: bold;
  padding: 12px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.btn:hover {
  background: #1f6391;
}

.message {
  margin-top: 15px;
  font-weight: bold;
  color: #27ae60;
}
</style>
