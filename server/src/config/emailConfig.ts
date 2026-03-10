import nodemailer from 'nodemailer';
import env from './env';

const transporter = nodemailer.createTransport({
  host: env.nodemailer.smtpHost,
  port: env.nodemailer.smtpPort ? parseInt(env.nodemailer.smtpPort, 10) : undefined,
  secure: false,  // true pour les connexions sécurisées (port 465), false pour TLS (587)
  auth: {
    user: env.nodemailer.smtpUser,
    pass: env.nodemailer.smtpPass,
  },
});

export default transporter;