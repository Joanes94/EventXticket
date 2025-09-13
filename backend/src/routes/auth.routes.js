const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const {verifyToken, isAdmin} = require("../middlewares/auth.middleware");

// Inscription (client uniquement)
router.post("/register", authController.register);

// Connexion
router.post("/login", authController.login);

// Admin : voir tous les utilisateurs
router.get(
  "/admin/users", verifyToken, isAdmin, authController.getAllUsersForAdmin
);


// Mettre à jour mes informations
router.put("/me",verifyToken,  authController.updateUser);

// Changer mon mot de passe ( en étant connecté)
router.put("/change-password", verifyToken, authController.changePassword);

// Supprimer mon compte
router.delete("/me", verifyToken,  authController.deleteUser);

// Mot de passe oublié 
router.post("/forgot-password", authController.forgotPassword);

// Formulaire HTML pour réinitialiser
router.get("/reset-password/:token", (req, res) => {
  const { token } = req.params;

  res.send(`
    <html>
  <head>
    <title>Réinitialisation du mot de passe</title>
    <style>
      .toggle-btn {
        cursor: pointer;
        margin-left: 8px;
      }
    </style>
  </head>
  <body>
    <h2>Changer votre mot de passe</h2>
    <form action="/api/auth/reset-password/${token}" method="POST">
      
      <label>Nouveau mot de passe :</label><br/>
      <input type="password" id="password" name="password" required/>
      <span class="toggle-btn" onclick="togglePassword('password')">👁️</span>
      <br/><br/>

      <label>Confirmer le mot de passe :</label><br/>
      <input type="password" id="confirmPassword" name="confirmPassword" required/>
      <span class="toggle-btn" onclick="togglePassword('confirmPassword')">👁️</span>
      <br/><br/>

      <button type="submit">Valider</button>
    </form>

    <script>
      function togglePassword(fieldId) {
        const input = document.getElementById(fieldId);
        if (input.type === "password") {
          input.type = "text";
        } else {
          input.type = "password";
        }
      }
    </script>
  </body>
</html>
  `);
});

// Traitement du formulaire (POST)
router.post("/reset-password/:token", authController.resetPassword);

module.exports = router;
