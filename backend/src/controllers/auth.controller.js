const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/mail");

exports.register = (req, res) => {
  const { nom, prenoms, email, sexe, age, telephone, mot_de_passe, mot_de_passe_confirme } = req.body;

  // Vérification mot de passe
  if (mot_de_passe !== mot_de_passe_confirme) {
    return res.status(400).json({ message: "Les mots de passe ne correspondent pas." });
  }

  // Vérification email déjà utilisé
  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length > 0) return res.status(400).json({ message: "Email déjà utilisé." });

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

    // Insertion (par défaut role = client)
    const sql = "INSERT INTO users (nom, prenoms, email, sexe, age, telephone, mot_de_passe, role) VALUES (?,?,?,?,?,?,?,?)";
    db.query(sql, [nom, prenoms, email, sexe, age, telephone, hashedPassword, "client"], (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.status(201).json({ message: "Utilisateur inscrit avec succès !" });
    });
  });
};

exports.login = (req, res) => {
  const { email, mot_de_passe } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length === 0) return res.status(400).json({ message: "Email ou mot de passe incorrect." });

    const user = result[0];

    // Vérification du mot de passe
    const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!isMatch) return res.status(400).json({ message: "Email ou mot de passe incorrect." });

    // Génération d’un token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Connexion réussie",
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenoms: user.prenoms,
        email: user.email,
        role: user.role,
      },
    });
  });
};


// === Admin : voir tous les utilisateurs ===
exports.getAllUsersForAdmin = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé 🚫" });
  }

  const sql = `
    SELECT id, nom, prenoms, email, role, created_at
    FROM users
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};



// 1. Demander la réinitialisation du mot de passe
exports.forgotPassword = (req, res) => {
  const { email } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";
  db.query(sql, [email], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) {
      return res.status(404).json({ message: "Email non trouvé" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000); // expire dans 15 min

    const insert = "INSERT INTO password_resets (email, token, expires) VALUES (?,?,?)";
    db.query(insert, [email, token, expires], async (err2) => {
      if (err2) return res.status(500).json({ error: err2 });

      // Envoyer mail
      const resetLink = `http://localhost:5000/api/auth/reset-password/${token}`;
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Réinitialisation du mot de passe",
        html: `
          <h3>Réinitialisation du mot de passe</h3>
          <p>Cliquez sur le lien ci-dessous pour changer votre mot de passe :</p>
          <a href="${resetLink}">${resetLink}</a>
          <p>Ce lien expire dans 15 minutes.</p>
        `
      });

      res.json({ message: "Lien de réinitialisation envoyé par mail 📧" });
    });
  });
};

// 2. Réinitialiser le mot de passe
exports.resetPassword = (req, res) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body || {};

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Les mots de passe ne correspondent pas ❌" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Les mots de passe ne correspondent pas" });
  }


  const sql = "SELECT * FROM password_resets WHERE token = ? AND expires > NOW()";
  db.query(sql, [token], async (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) {
      return res.status(400).json({ message: "Lien invalide ou expiré" });
    }

    const email = results[0].email;
    const hashedPassword = await bcrypt.hash(password, 10);

    // Mettre à jour le mot de passe
const update = "UPDATE users SET mot_de_passe = ? WHERE email = ?";
db.query(update, [hashedPassword, email], (err2) => {
  if (err2) return res.status(500).json({ error: err2 });

  // Supprimer le token après succès
  db.query("DELETE FROM password_resets WHERE token = ?", [token]);

  // Réponse HTML avec message de succès
  res.send(`
    <html>
      <head>
        <title>Mot de passe réinitialisé</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            text-align: center;
            margin-top: 100px;
          }
          h2 {
            color: green;
          }
          a {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 15px;
            background-color: #007BFF;
            color: white;
            text-decoration: none;
            border-radius: 5px;
          }
          a:hover {
            background-color: #0056b3;
          }
        </style>
      </head>
      <body>
        <h2>Mot de passe réinitialisé avec succès ✅</h2>
        <a href="http://localhost:5000/api/auth/login">Se connecter</a>
      </body>
    </html>
  `);
});

  });
};


// 🔄 Mettre à jour son propre compte
exports.updateUser = (req, res) => {
  const userId = req.user.id; // ✅ défini par authMiddleware
  const { nom, prenoms, email, age, telephone } = req.body;

  let fields = [];
  let values = [];

  if (nom) { fields.push("nom = ?"); values.push(nom); }
  if (prenoms) { fields.push("prenoms = ?"); values.push(prenoms); }
  if (email) { fields.push("email = ?"); values.push(email); }
  if (age) { fields.push("age = ?"); values.push(age); }
  if (telephone) { fields.push("telephone = ?"); values.push(telephone); }

  if (fields.length === 0) {
    return res.status(400).json({ message: "Aucune donnée à mettre à jour" });
  }

  const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
  values.push(userId);

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: err });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé ❌" });
    }

    res.json({ message: "Compte mis à jour avec succès ✅" });
  });
};

// 🔑 Changer son mot de passe (quand on est connecté)
exports.changePassword = async (req, res) => {
  const userId = req.user.id;
  const { oldPassword, newPassword, confirmPassword } = req.body;

  if (!oldPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({ message: "Tous les champs sont requis" });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ message: "Les mots de passe ne correspondent pas ❌" });
  }

  // Vérifier l’ancien mot de passe
  const sql = "SELECT mot_de_passe FROM users WHERE id = ?";
  db.query(sql, [userId], async (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "Utilisateur non trouvé" });

    const valid = await bcrypt.compare(oldPassword, results[0].mot_de_passe);
    if (!valid) {
      return res.status(400).json({ message: "Ancien mot de passe incorrect ❌" });
    }

    // Mettre à jour avec le nouveau mot de passe
    const hashed = await bcrypt.hash(newPassword, 10);
    const update = "UPDATE users SET mot_de_passe = ? WHERE id = ?";
    db.query(update, [hashed, userId], (err2) => {
      if (err2) return res.status(500).json({ error: err2 });
      res.json({ message: "Mot de passe mis à jour avec succès ✅" });
    });
  });
};



// ❌ Supprimer son propre compte
exports.deleteUser = (req, res) => {
  const userId = req.user.id;

  const sql = "DELETE FROM users WHERE id = ?";
  db.query(sql, [userId], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "Compte supprimé avec succès ❌" });
  });
};
