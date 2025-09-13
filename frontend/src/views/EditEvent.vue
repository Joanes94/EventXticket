<template>
  <div class="page-container">
    <h2>✏️ Modifier l'événement</h2>

    <form @submit.prevent="handleUpdate" v-if="formLoaded">
      <input v-model="form.title" placeholder="Titre" required />
      <textarea v-model="form.description" placeholder="Description"></textarea>
      <input v-model="form.location" placeholder="Lieu" />
      <input v-model="form.date_event" type="date" required />
      <input v-model.number="form.prix_unitaire" type="number" placeholder="Prix unitaire" />
      <input v-model.number="form.total_places" type="number" placeholder="Nombre de places" />

      <button type="submit">💾 Mettre à jour</button>
    </form>

    <p v-else>Chargement des données...</p>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import axios from "axios";
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

const formLoaded = ref(false);

const form = reactive({
  title: "",
  description: "",
  location: "",
  date_event: "",
  prix_unitaire: 0,
  total_places: 0,
  available_places: 0,
});

// 🔹 Charger les infos de l'évènement
onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.get(`http://localhost:5000/api/events/${route.params.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    Object.assign(form, res.data);
    formLoaded.value = true;
  } catch (err: any) {
    alert(err.response?.data?.message || "Erreur de chargement ❌");
  }
});

// 🔹 Mettre à jour l'évènement
const handleUpdate = async () => {
  try {
    const token = localStorage.getItem("token");
    await axios.put(`http://localhost:5000/api/events/${route.params.id}`, form, {
      headers: { Authorization: `Bearer ${token}` },
    });
    alert("Événement mis à jour ✅");
    router.push("/organisateur/dashboard");
  } catch (err: any) {
    alert(err.response?.data?.message || "Erreur lors de la mise à jour ❌");
  }
};
</script>

<style scoped>
.page-container {
  max-width: 600px;
  margin: auto;
  padding: 20px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

input,
textarea {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

button {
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
</style>
