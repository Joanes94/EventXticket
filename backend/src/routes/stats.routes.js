const express = require("express");
const router = express.Router();
const statsController = require("../controllers/stats.controller");
const {verifyToken,isAdmin} = require("../middlewares/auth.middleware");

// Stats globales → réservé Admin
router.get("/globales", verifyToken, isAdmin, statsController.getGlobalStats);

// Stats par événement → Admin OU Organisateur propriétaire
router.get("/event/:id", verifyToken,  statsController.getEventStats);

module.exports = router;
