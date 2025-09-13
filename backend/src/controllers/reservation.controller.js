const db = require("../config/db");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const fs = require("fs");
const path = require("path");
const transporter = require("../config/mail");


// Génération du pdf 
exports.generateTicketPDF = async (reservation, user, event, qrCodeDataUrl) => {
  return new Promise((resolve, reject) => {
    try {
      const ticketsDir = path.join(__dirname, "../tickets");
      if (!fs.existsSync(ticketsDir)) {
        fs.mkdirSync(ticketsDir, { recursive: true });
      }

      const ticketPath = path.join(ticketsDir, `ticket_${reservation.id}.pdf`);
      const doc = new PDFDocument({ margin: 50 });

      const stream = fs.createWriteStream(ticketPath);
      doc.pipe(stream);

      // === En-tête ===
      doc
        .fontSize(20)
        .text("Ticket de Réservation", { align: "center", underline: true })
        .moveDown(2);

      // === Infos personnelles ===
      doc.fontSize(14).text(" Informations Personnelles", { underline: true });
      doc.fontSize(12)
        .text(`ID Client : ${user.id}`)
        .text(`Nom : ${user.nom}`)
        .text(`Prénoms : ${user.prenoms}`)
        .text(`Email : ${user.email}`)
        .text(`Sexe : ${user.sexe}`)
        .text(`Âge : ${user.age} ans`)
        .text(`Téléphone : ${user.telephone}`)
        .moveDown(1.5);

      // === Infos Évènement ===
      doc.fontSize(14).text(" Évènement", { underline: true });
      doc.fontSize(12)
        .text(`Titre : ${event.titre}`)
        .text(`Date & Heure : ${new Date(event.date).toLocaleString()}`)
        .text(`Lieu : ${event.lieu}`)
        .moveDown(1.5);

      // === Infos Réservation ===
      doc.fontSize(14).text(" Réservation", { underline: true });
      doc.fontSize(12)
        .text(`ID Réservation : ${reservation.id}`)
        .text(`Prix unitaire : ${reservation.prixUnitaire} FCFA`)
        .text(`Nombre de places : ${reservation.nombrePlaces}`)
        .text(`Montant total : ${reservation.montantTotal} FCFA`)
        .text(`Moyen de paiement : ${reservation.moyenPaiement}`)
        .moveDown(2);

      // === QR Code ===
      doc.fontSize(14).text(" Code QR", { underline: true });
      const qrImage = qrCodeDataUrl.replace(/^data:image\/png;base64,/, "");
      const qrBuffer = Buffer.from(qrImage, "base64");
      doc.image(qrBuffer, { fit: [150, 150], align: "center" }).moveDown(2);

      // === Pied de page ===
      doc
        .fontSize(10)
        .text(`Émis le : ${new Date().toLocaleString()}`, { align: "right" });

      doc.end();

      stream.on("finish", () => {
        resolve(ticketPath);
      });
      stream.on("error", reject);

    } catch (error) {
      reject(error);
    }
  });
};

// Créer une réservation
exports.createReservation = (req, res) => {
  const { event_id, nombre_places, moyen_paiement } = req.body;
  const user_id = req.user.id;

  // Vérifier les places disponibles
  const checkSql = "SELECT prix_unitaire, available_places, title, date_event, location FROM events WHERE id = ?";
  db.query(checkSql, [event_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "Événement introuvable" });

    const event = results[0];
    if (event.available_places < nombre_places) {
      return res.status(400).json({ message: "Pas assez de places disponibles" });
    }

    const montant_total = nombre_places * event.prix_unitaire;

    // Insertion réservation (⚠️ sans prix_unitaire car il est dans events)
    const insertSql = `
      INSERT INTO reservations (user_id, event_id, nombre_places, montant_total, moyen_paiement)
      VALUES (?,?,?,?,?)`;
    db.query(insertSql, [user_id, event_id, nombre_places, montant_total, moyen_paiement], async (err, result) => {
      if (err) return res.status(500).json({ error: err });

      // Mise à jour des places disponibles
      const updateSql = "UPDATE events SET available_places = available_places - ? WHERE id = ?";
      db.query(updateSql, [nombre_places, event_id]);

      // === Génération du ticket PDF ===
      try {
        const reservationId = result.insertId;
        const ticketPath = path.join(__dirname, `../tickets/ticket_${reservationId}.pdf`);

        // Générer QR code
        const qrData = `Reservation #${reservationId} | Event: ${event.title} | Places: ${nombre_places}`;
        const qrImage = await QRCode.toDataURL(qrData);

        // Récup infos utilisateur
        const userSql = "SELECT id, nom, prenoms, email, sexe, age, telephone FROM users WHERE id = ?";
        db.query(userSql, [user_id], (err, userResult) => {
          if (err) return res.status(500).json({ error: err });
          const user = userResult[0];

          // === Création PDF ===
          const doc = new PDFDocument({ margin: 50 });
          const stream = fs.createWriteStream(ticketPath);
          doc.pipe(stream);

          // En-tête
          doc
            .fontSize(20)
            .text(" Ticket de Réservation", { align: "center", underline: true })
            .moveDown(2);

          // Infos personnelles
          doc.fontSize(14).text(" Informations Personnelles", { underline: true });
          doc.fontSize(12)
            .text(`ID Client : ${user.id}`)
            .text(`Nom : ${user.nom}`)
            .text(`Prénoms : ${user.prenoms}`)
            .text(`Email : ${user.email}`)
            .text(`Sexe : ${user.sexe}`)
            .text(`Âge : ${user.age} ans`)
            .text(`Téléphone : ${user.telephone}`)
            .moveDown(1.5);

          // Infos évènement
          doc.fontSize(14).text(" Évènement", { underline: true });
          doc.fontSize(12)
            .text(`Titre : ${event.title}`)
            .text(`Date & Heure : ${new Date(event.date_event).toLocaleString()}`)
            .text(`Lieu : ${event.location}`)
            .moveDown(1.5);

          // Infos réservation
          doc.fontSize(14).text(" Réservation", { underline: true });
          doc.fontSize(12)
            .text(`Réservation #${reservationId}`)
            .text(`Prix unitaire : ${event.prix_unitaire} FCFA`)
            .text(`Nombre de places : ${nombre_places}`)
            .text(`Montant total : ${montant_total} FCFA`)
            .text(`Moyen de paiement : ${moyen_paiement}`)
            .moveDown(2);

          // QR Code
          doc.fontSize(14).text(" Code QR", { underline: true });
          const qrImageBuffer = Buffer.from(qrImage.split(",")[1], "base64");
          doc.image(qrImageBuffer, { fit: [120, 120], align: "center" }).moveDown(2);

          // Pied de page
          doc
            .fontSize(10)
            .text(`Émis le : ${new Date().toLocaleString()}`, { align: "right" });

          doc.end();

          // Quand PDF terminé
          stream.on("finish", async () => {
            try {
              // ✅ Envoi email avec PDF en pièce jointe
              await transporter.sendMail({
                from: `"EventX Ticket" <${process.env.EMAIL_USER}>`,
                to: user.email,
                subject: `🎟️ Votre ticket pour ${event.title}`,
                text: `Bonjour ${user.prenoms},\n\nMerci pour votre réservation. Veuillez trouver en pièce jointe votre ticket.\n\nBon évènement !`,
                attachments: [
                  {
                    filename: `ticket_${reservationId}.pdf`,
                    path: ticketPath
                  }
                ]
              });

              res.status(201).json({
                message: "Réservation effectuée avec succès 🎉",
                reservation: {
                  id: reservationId,
                  user_id,
                  event_id,
                  prix_unitaire: event.prix_unitaire,
                  nombre_places,
                  montant_total,
                  moyen_paiement
                },
                ticket_url: `/tickets/ticket_${reservationId}.pdf`,
                notification: "Email envoyé ✅"
              });
            } catch (mailError) {
              console.error("Erreur envoi mail:", mailError);
              res.status(500).json({ message: "Réservation ok mais échec envoi mail" });
            }
          });
        });
      } catch (pdfError) {
        console.error("Erreur PDF:", pdfError);
        res.status(500).json({ message: "Réservation ok mais échec génération ticket PDF" });
      }
    });
  });
};




// Voir toutes mes réservations
exports.getMyReservations = (req, res) => {
  const user_id = req.user.id;
  const sql = `
    SELECT r.*, e.title, e.date_event, e.location
    FROM reservations r
    JOIN events e ON r.event_id = e.id
    WHERE r.user_id = ?`;
  db.query(sql, [user_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};

// Annuler une réservation (optionnel)
exports.cancelReservation = (req, res) => {
  const reservationId = req.params.id;
  const user_id = req.user.id;

  // Vérifier si la réservation existe et appartient à l’utilisateur
  const checkSql = "SELECT * FROM reservations WHERE id = ? AND user_id = ?";
  db.query(checkSql, [reservationId, user_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "Réservation introuvable" });

    const reservation = results[0];

    // Supprimer la réservation
    const deleteSql = "DELETE FROM reservations WHERE id = ?";
    db.query(deleteSql, [reservationId], (err) => {
      if (err) return res.status(500).json({ error: err });

      // Restituer les places
      const updateSql = "UPDATE events SET available_places = available_places + ? WHERE id = ?";
      db.query(updateSql, [reservation.nombre_places, reservation.event_id]);

      res.json({ message: "Réservation annulée avec succès" });
    });
  });
};

// Admin : voir toutes les réservations pour un event_id donné
exports.getReservationsByEventAdmin = (req, res) => {
  const { event_id } = req.params;

  const sql = `
    SELECT 
      r.id, r.nombre_places, r.montant_total, r.date_reservation,
      u.nom, u.prenoms, u.email,
      e.title, e.date_event, e.location
    FROM reservations r
    JOIN users u ON r.user_id = u.id
    JOIN events e ON r.event_id = e.id
    WHERE r.event_id = ?`;

  db.query(sql, [event_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};



// Organisateur : voir les réservations de ses événements (filtrées par event_id)
exports.getReservationsByEventOrganizer = (req, res) => {
  const { event_id } = req.params;
  const organizer_id = req.user.id;

  const sql = `
    SELECT r.*, u.nom, u.prenoms, u.email, e.title, e.date_event, e.location
    FROM reservations r
    JOIN users u ON r.user_id = u.id
    JOIN events e ON r.event_id = e.id
    WHERE r.event_id = ? AND e.organizer_id = ?`;

  db.query(sql, [event_id, organizer_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};

