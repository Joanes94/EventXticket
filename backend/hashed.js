const bcrypt = require("bcryptjs");

// Liste des utilisateurs avec leurs mots de passe en clair
const users = [
  { nom: "AZON", prenoms: "Yélian Joanès", email: "yelianjoanesazon1@gmail.com", password: "Admin123" },
  { nom: "Kouassi", prenoms: "Jean", email: "orga1@eventxticket.com", password: "Orga123" },
  { nom: "Dossou", prenoms: "Mireille", email: "orga2@eventxticket.com", password: "Orga123" },
  { nom: "AZON", prenoms: "Fifamè Esméralda", email: "orga3@eventxticket.com", password: "Orga123" },
];

async function generateHashes() {
  for (let user of users) {
    const hashed = await bcrypt.hash(user.password, 10);
    console.log(`
      -- ${user.nom} ${user.prenoms}
      Email : ${user.email}
      Mot de passe (clair) : ${user.password}
      Mot de passe (hashé) : ${hashed}
    `);
  }
}

generateHashes();
