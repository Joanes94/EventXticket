const db = require("../config/db");

// Créer un événement (organisateur uniquement)
exports.createEvent = (req, res) => {
  const { title, description, location, date_event, prix_unitaire, total_places } = req.body;
  const organizer_id = req.user.id;
  const fichier = req.file ? req.file.filename : null;

  // 🔹 Normalisation : si vide ou null → chaîne vide
  const safeDescription = description && description.trim() !== "" ? description : "";
  const safeLocation = location && location.trim() !== "" ? location : "";

  const sql = `
    INSERT INTO events 
    (title, description, location, date_event, prix_unitaire, total_places, available_places, fichier, organizer_id) 
    VALUES (?,?,?,?,?,?,?,?,?)`;

  db.query(
    sql,
    [title, safeDescription, safeLocation, date_event, prix_unitaire, total_places, total_places, fichier, organizer_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.status(201).json({ message: "Événement créé avec succès !" });
    }
  );
};


// Lire tous les événements (accessible à tout le monde)
exports.getAllEvents = (req, res) => {
  db.query("SELECT e.*, u.nom as organizer_nom, u.prenoms as organizer_prenoms FROM events e JOIN users u ON e.organizer_id = u.id",
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      res.status(200).json(results);
    }
  );
};

// Lire un seul événement
exports.getEventById = (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM events WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length === 0) return res.status(404).json({ message: "Événement non trouvé" });
    res.status(200).json(result[0]);
  });
};

// Récupérer les événements créés par l’organisateur connecté
exports.getMyEvents = (req, res) => {
  const user = req.user;

  let sql;
  let values;

  if (user.role === "admin") {
    // 🔹 Un admin peut voir tous les événements
    sql = `
      SELECT e.*, u.nom AS organizer_nom, u.email AS organizer_email
      FROM events e
      JOIN users u ON e.organizer_id = u.id
    `;
    values = [];
  } else if (user.role === "organisateur") {
    // 🔹 Un organisateur ne voit que ses propres événements
    sql = `
      SELECT e.*, u.nom AS organizer_nom, u.email AS organizer_email
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      WHERE e.organizer_id = ?
    `;
    values = [user.id];
  } else {
    // 🔹 Un client n’a pas accès
    return res.status(403).json({ message: "Accès refusé 🚫" });
  }

  db.query(sql, values, (err, results) => {
    if (err) return res.status(500).json({ error: err });

    if (results.length === 0) {
      return res.status(404).json({ message: "Aucun évènement trouvé ❌" });
    }

    res.json(results);
  });
};



// Mettre à jour un événement (organisateur de l’événement OU admin)
exports.updateEvent = (req, res) => {
  const { id } = req.params;
  const { title, description, location, date_event, prix_unitaire, total_places, available_places } = req.body;
  const fichier = req.file ? req.file.filename : null;

  // Vérifier si c’est bien l’organisateur du même event ou admin
  db.query("SELECT * FROM events WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length === 0) return res.status(404).json({ message: "Événement non trouvé" });

    const event = result[0];
    if (req.user.role !== "admin" && req.user.id !== event.organizer_id) {
      return res.status(403).json({ message: "Accès refusé !" });
    }

    const sql = `
      UPDATE events SET title=?, description=?, location=?, date_event=?, 
      prix_unitaire=?, total_places=?, available_places=?, fichier=? WHERE id=?`;

    db.query(sql,
      [title, description, location, date_event, prix_unitaire, total_places, available_places, fichier || event.fichier, id],
      (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.status(200).json({ message: "Événement mis à jour avec succès !" });
      }
    );
  });
};

// Supprimer un événement (organisateur du même event OU admin)
exports.deleteEvent = (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM events WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length === 0) return res.status(404).json({ message: "Événement non trouvé" });

    const event = result[0];
    if (req.user.role !== "admin" && req.user.id !== event.organizer_id) {
      return res.status(403).json({ message: "Accès refusé !" });
    }

    db.query("DELETE FROM events WHERE id = ?", [id], (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.status(200).json({ message: "Événement supprimé avec succès !" });
    });
  });
};

// Recherche d'évènements
exports.searchEvents = (req, res) => {
  const { title, date, heure, prix } = req.query;

  let conditions = [];
  let values = [];

  if (title) { conditions.push("titre LIKE ?"); values.push(`%${title}%`); }
  if (date) { conditions.push("date = ?"); values.push(date); }
  if (heure) { conditions.push("heure = ?"); values.push(heure); }
  if (prix) { conditions.push("prix_unitaire = ?"); values.push(prix); }

  let sql = "SELECT * FROM events";
  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }

  db.query(sql, values, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results); // liste filtrée
  });
};

