const express = require("express");
const router = express.Router();
const reservationController = require("../controllers/reservation.controller");
const {verifyToken,isAdmin,isOrganisateur} = require("../middlewares/auth.middleware");

// Routes protégées (uniquement utilisateur connecté)
router.post("/",verifyToken,  reservationController.createReservation);
router.get("/mes-reservations",verifyToken, reservationController.getMyReservations);
router.delete("/:id",verifyToken,  reservationController.cancelReservation);

// Admin : voir toutes les réservations d’un event_id
router.get(
  "/admin/event/:event_id",verifyToken, isAdmin,  reservationController.getReservationsByEventAdmin
);

// Organisateur : voir les réservations d’un event_id qu’il a créé
router.get(
  "/organizer/event/:event_id",verifyToken, isOrganisateur,  reservationController.getReservationsByEventOrganizer
);


module.exports = router;
