<template>
  <div class="profile-page">
    <h2>👤 Mon Profil</h2>

    <!-- 🔹 Formulaire mise à jour profil -->
    <form @submit.prevent="updateProfile" class="profile-form">
      <div class="form-group">
        <label>Nom :</label>
        <input v-model="user.nom" type="text" />
      </div>
      <div class="form-group">
        <label>Prénoms :</label>
        <input v-model="user.prenoms" type="text" />
      </div>
      <div class="form-group">
        <label>Email :</label>
        <input v-model="user.email" type="email" />
      </div>
      <div class="form-group">
        <label>Âge :</label>
        <input v-model="user.age" type="number" />
      </div>
      <div class="form-group">
        <label>Téléphone :</label>
        <input v-model="user.telephone" type="text" />
      </div>

      <div class="actions">
        <button type="submit" class="btn update">💾 Mettre à jour</button>
        <button type="button" class="btn delete" @click="deleteAccount">
          ❌ Supprimer mon compte
        </button>
      </div>
    </form>

    <p v-if="message" class="message">{{ message }}</p>

    <!-- 🔹 Formulaire changement mot de passe -->
    <div class="password-section">
      <h3>🔑 Changer mon mot de passe</h3>
      <form @submit.prevent="changePassword" class="password-form">
        <div class="form-group">
          <label>Ancien mot de passe :</label>
          <input type="password" v-model="oldPassword" required />
        </div>
        <div class="form-group">
          <label>Nouveau mot de passe :</label>
          <input type="password" v-model="newPassword" required />
        </div>
        <div class="form-group">
          <label>Confirmer le mot de passe :</label>
          <input type="password" v-model="confirmPassword" required />
        </div>
        <button type="submit" class="btn update">🔄 Mettre à jour le mot de passe</button>
      </form>

      <p v-if="pwdMessage" :class="{ success: pwdSuccess, error: !pwdSuccess }">
        {{ pwdMessage }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();
const user = ref({
  nom: "",
  prenoms: "",
  email: "",
  age: null,
  telephone: "",
});
const message = ref("");

// 🔹 États pour changement mot de passe
const oldPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const pwdMessage = ref("");
const pwdSuccess = ref(false);

// Charger mes infos depuis le backend
onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.get("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    user.value = res.data;
  } catch (err) {
    console.error("Erreur lors du chargement du profil :", err);
  }
});

// Mettre à jour le profil
const updateProfile = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.put(
      "http://localhost:5000/api/auth/me",
      user.value,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    message.value = res.data.message;
  } catch (err) {
    console.error("Erreur lors de la mise à jour :", err);
    message.value = "❌ Impossible de mettre à jour le profil.";
  }
};

// Supprimer son compte
const deleteAccount = async () => {
  if (!confirm("⚠️ Êtes-vous sûr de vouloir supprimer votre compte ?")) return;

  try {
    const token = localStorage.getItem("token");
    await axios.delete("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Déconnexion auto après suppression
    localStorage.removeItem("token");
    alert("✅ Compte supprimé avec succès.");
    router.push("/login");
  } catch (err) {
    console.error("Erreur lors de la suppression :", err);
    message.value = "❌ Impossible de supprimer le compte.";
  }
};

// Changer le mot de passe
const changePassword = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.put(
      "http://localhost:5000/api/auth/change-password",
      {
        oldPassword: oldPassword.value,
        newPassword: newPassword.value,
        confirmPassword: confirmPassword.value,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    pwdMessage.value = res.data.message;
    pwdSuccess.value = true;

    // Reset form
    oldPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
  } catch (err: any) {
    pwdMessage.value = err.response?.data?.message || "❌ Erreur";
    pwdSuccess.value = false;
  }

  setTimeout(() => {
      localStorage.removeItem("token");
      alert("Votre mot de passe a été changé. Veuillez vous reconnecter.");
      router.push("/login");
    }, 2000); // on attend 2s pour que l’utilisateur voie le message
  
};
</script>

<style scoped>
.profile-page {
  max-width: 600px;
  margin: auto;
  padding: 20px;
  background: #e0f0ff; /* fond bleu clair */
  border-radius: 15px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.profile-form,
.password-form {
  background: #ffffff; /* blanc pour contraster avec le bleu */
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.1);
  margin-bottom: 25px;
}

.form-group {
  margin-bottom: 15px;
  text-align: left;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 5px;
  color: #34495e;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #b0c4de;
  transition: all 0.3s ease;
}

.form-group input:focus {
  border-color: #3498db;
  box-shadow: 0 0 5px rgba(52, 152, 219, 0.5);
  outline: none;
}

.actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  color: white;
  transition: all 0.3s ease;
}

.update {
  background: #2980b9; /* bleu foncé */
}

.delete {
  background: #c0392b;
}

.update:hover {
  background: #1f6090;
}

.delete:hover {
  background: #922b21;
}

.message {
  margin-top: 15px;
  font-weight: bold;
  text-align: center;
  color: #34495e;
}

.password-section h3 {
  margin-bottom: 15px;
  color: #2c3e50;
}

.success {
  color: green;
  margin-top: 10px;
}

.error {
  color: red;
  margin-top: 10px;
}
</style>

