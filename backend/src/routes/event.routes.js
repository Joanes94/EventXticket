const express = require("express");
const router = express.Router();
const eventController = require("../controllers/event.controller");
const { verifyToken, isOrganisateur } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload");

// Routes publiques
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);
router.get("/search", eventController.searchEvents);

// Routes pour voir ses propres évènéments (Organisateur de l'évènement ou l'admin)
// Récupérer les évènements d’un organisateur connecté
router.get("/mine", verifyToken, (req, res) => {
  const user = req.user; // récupéré via verifyToken
  if (user.role !== "organisateur") {
    return res.status(403).json({ message: "Accès réservé aux organisateurs 🚫" });
  }

  const sql = "SELECT * FROM events WHERE organizer_id = ?";
  db.query(sql, [user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    res.json(rows);
  });
});


// Routes protégées
router.post("/", verifyToken, isOrganisateur, upload.single("fichier"), eventController.createEvent);
router.put("/:id", verifyToken, upload.single("fichier"), eventController.updateEvent);
router.delete("/:id", verifyToken, eventController.deleteEvent);

module.exports = router;
