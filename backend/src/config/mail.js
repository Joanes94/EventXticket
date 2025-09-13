// config/mail.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // ou autre service SMTP
  auth: {
    user: process.env.EMAIL_USER,  // défini dans .env
    pass: process.env.EMAIL_PASS   // mot de passe applicatif
  }
});

module.exports = transporter;
