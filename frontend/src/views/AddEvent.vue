<template>
  <div class="add-event">
    <h2>➕ Créer un nouvel évènement</h2>

    <form @submit.prevent="createEvent" class="event-form" enctype="multipart/form-data">
      <!-- Titre -->
      <div class="form-group">
        <label for="title">Titre :</label>
        <input v-model="event.title" type="text" id="title" required />
      </div>

      <!-- Description -->
      <div class="form-group">
        <label for="description">Description :</label>
        <textarea v-model="event.description" id="description" rows="3"></textarea>
      </div>

      <!-- Lieu -->
      <div class="form-group">
        <label for="location">Lieu :</label>
        <input v-model="event.location" type="text" id="location" />
      </div>

      <!-- Date -->
      <div class="form-group">
        <label for="date_event">Date et heure :</label>
        <input v-model="event.date_event" type="datetime-local" id="date_event" required />
      </div>

      <!-- Prix -->
      <div class="form-group">
        <label for="prix_unitaire">Prix unitaire (FCFA) :</label>
        <input v-model.number="event.prix_unitaire" type="number" id="prix_unitaire" required />
      </div>

      <!-- Places -->
      <div class="form-group">
        <label for="total_places">Nombre total de places :</label>
        <input v-model.number="event.total_places" type="number" id="total_places" required />
      </div>

      <!-- Image -->
      <div class="form-group">
        <label for="fichier">Image de l’évènement :</label>
        <input type="file" id="fichier" @change="handleFileUpload" />
      </div>

      <!-- Boutons -->
      <div class="actions">
        <button type="submit" class="btn create">✅ Créer</button>
        <router-link to="/organisateur/dashboard" class="btn cancel">❌ Annuler</router-link>
      </div>
    </form>

    <p v-if="message" class="message">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();

const event = reactive({
  title: "",
  description: "",
  location: "",
  date_event: "",
  prix_unitaire: 0,
  total_places: 0,
});

const fichier = ref<File | null>(null);
const message = ref("");

// Récupérer fichier
const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    fichier.value = target.files[0];
  }
};

// Créer un évènement
const createEvent = async () => {
  try {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("title", event.title);
    formData.append("description", event.description);
    formData.append("location", event.location);
    formData.append("date_event", event.date_event);
    formData.append("prix_unitaire", String(event.prix_unitaire));
    formData.append("total_places", String(event.total_places));
    if (fichier.value) {
      formData.append("fichier", fichier.value);
    }

    await axios.post("http://localhost:5000/api/events", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });

    alert("Évènement créé avec succès 🎉");
    router.push("/organisateur/dashboard");
  } catch (err: any) {
    console.error("Erreur :", err);
    message.value = err.response?.data?.message || "❌ Erreur lors de la création.";
  }
};
</script>

<style scoped>
.add-event {
  max-width: 600px;
  margin: auto;
  padding: 25px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  margin-bottom: 20px;
  color: #2c3e50;
}

.event-form {
  display: flex;
  flex-direction: column;
}

.form-group {
  margin-bottom: 15px;
  text-align: left;
}

label {
  font-weight: bold;
  margin-bottom: 6px;
  display: block;
}

input,
textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
}

textarea {
  resize: none;
}

.actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.btn {
  padding: 10px 15px;
  border-radius: 6px;
  font-weight: bold;
  text-align: center;
  cursor: pointer;
  text-decoration: none;
  border: none;
  color: white;
}

.create {
  background: #27ae60;
}
.create:hover {
  background: #219150;
}

.cancel {
  background: #e74c3c;
}
.cancel:hover {
  background: #c0392b;
}

.message {
  margin-top: 15px;
  text-align: center;
  font-weight: bold;
  color: red;
}
</style>
