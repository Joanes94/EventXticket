const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const db = require("./config/db");
const bodyParser = require("body-parser");

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // accès aux fichiers uploadés

// Route pour la lecture du changement de mot de passe
  
  // Pour formulaire HTML classique
app.use(bodyParser.urlencoded({ extended: true }));

// Routes pour les inscriptions et connexions
const authRoutes = require("./routes/auth.routes");
app.use("/api/auth", authRoutes);

// Routes pour les évènements. 
const eventRoutes = require("./routes/event.routes");
app.use("/api/events", eventRoutes);

// Routes pour les réservations
const reservationRoutes = require("./routes/reservation.routes");
app.use("/api/reservations", reservationRoutes);

// Routes pour les statistiques
const statsRoutes = require("./routes/stats.routes");
app.use("/api/stats", statsRoutes);

// Routes pour les pdf 
const path = require("path");

app.get("/tickets/:filename", (req, res) => {
  const filePath = path.join(__dirname, "tickets", req.params.filename);
  res.download(filePath);
});




// Route test
app.get("/", (req, res) => {
  res.send("🚀 EventXticket Backend is running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});
