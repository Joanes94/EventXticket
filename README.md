# 🎟️ EventXticket

**EventXticket** est une application web de gestion d'événements et de billetterie en ligne.  
Elle se compose d’un **frontend Vue.js** et d’un **backend Node.js/Express** avec une base de données MySQL.

---

## 🚀 Fonctionnalités principales

- 👤 **Authentification et rôles**
  - Client : inscription, réservation d’événements
  - Organisateur : gestion des événements, suivi des réservations propre aux évènements créés
  - Administrateur : gestion des utilisateurs et supervision des evènements 

- 📅 **Événements**
  - Création, édition, suppression d’événements
  - Gestion du nombre de places

- 🎫 **Réservations**
  - Réservation par les clients
  - Visualisation des réservations côté admin/organisateur

- 🖥️ **Dashboard**
  - Tableau de bord personnalisé selon le rôle (admin, organisateur, client)

---

## 🛠️ Technologies utilisées

### Frontend
- Vue.js 3 (Composition API + Vue Router)
- Axios
- TailwindCSS

### Backend
- Node.js
- Express.js
- MySQL
- Bcrypt (hashage des mots de passe)
- JWT (authentification)

---

## 📂 Structure du projet

