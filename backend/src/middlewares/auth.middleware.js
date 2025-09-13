const jwt = require("jsonwebtoken");
const db = require("../config/db");

// Vérifie si le token JWT est présent et valide
exports.verifyToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(403).json({ message: "Token requis !" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Token invalide !" });
    req.user = decoded; // contient id, email, role
    next();
  });
};

// Vérifie si c’est un admin
exports.isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Utilisateur non authentifié  !" });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès réservé à l'admin !" });
  }
  next();
};

// Vérifie si c’est un organisateur
exports.isOrganisateur = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Utilisateur non authentifié !" });
  }
  if (req.user.role !== "organisateur") {
    return res.status(403).json({ message: "Accès réservé aux organisateurs !" });
  }
  next();
};



