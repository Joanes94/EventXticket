const db = require("../config/db");

// === Stats globales ===
// === Stats globales ===
exports.getGlobalStats = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé 🚫" });
  }

  const queries = {
    total_users: "SELECT COUNT(*) AS total FROM users",
    total_events: "SELECT COUNT(*) AS total FROM events",
    total_reservations: "SELECT COUNT(*) AS total FROM reservations",
    total_revenue: "SELECT COALESCE(SUM(montant_total), 0) AS total FROM reservations",
    reservations_evolution: `
      SELECT DATE(date_reservation) AS jour, COUNT(*) AS total_reservations
      FROM reservations
      GROUP BY DATE(date_reservation)
      ORDER BY jour ASC
    `
  };

  let results = {};
  let pending = Object.keys(queries).length;

  for (let key in queries) {
    db.query(queries[key], (err, rows) => {
      if (err) return res.status(500).json({ error: err });

      if (key === "reservations_evolution") {
        results[key] = rows; // tableau complet
      } else {
        results[key] = rows[0].total;
      }

      if (--pending === 0) {
        res.json(results); // format déjà prêt pour le DashboardAdmin.vue
      }
    });
  }
};



// === Stats par évènement ===
exports.getEventStats = (req, res) => {
  const eventId = req.params.id;
  const user = req.user;

  // Vérifier si organisateur est propriétaire ou si admin
  const checkSql = "SELECT organizer_id FROM events WHERE id = ?";
  db.query(checkSql, [eventId], (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    if (rows.length === 0) return res.status(404).json({ message: "Évènement introuvable" });

    const organisateurId = rows[0].organizer_id;

    if (user.role !== "admin" && user.id !== organisateurId) {
      return res.status(403).json({ message: "Accès refusé 🚫" });
    }

    // Plusieurs stats par event
    const queries = {
      total_billets: "SELECT COUNT(*) AS total FROM reservations WHERE event_id = ?",
      total_participants: "SELECT COUNT(DISTINCT user_id) AS total FROM reservations WHERE event_id = ?",
      revenus: "SELECT COALESCE(SUM(montant_total), 0) AS total FROM reservations WHERE event_id = ?",
      evolution: `
        SELECT DATE(date_reservation) AS jour, COUNT(*) AS total_reservations
        FROM reservations
        WHERE event_id = ?
        GROUP BY DATE(date_reservation)
        ORDER BY jour ASC
      `
    };

    let results = {};
    let pending = Object.keys(queries).length;

    for (let key in queries) {
      db.query(queries[key], [eventId], (err2, rows2) => {
        if (err2) return res.status(500).json({ error: err2 });
        results[key] = key === "evolution" ? rows2 : rows2[0].total;
        if (--pending === 0) {
          res.json({ stats_event: results });
        }
      });
    }
  });
};
