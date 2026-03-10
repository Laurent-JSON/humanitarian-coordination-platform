// src/utils/email.ts
import nodemailer from 'nodemailer';
import env from '../config/env';

// 1. Configuration du transporteur
const transporter = nodemailer.createTransport({
  host: env.nodemailer.smtpHost,
  port: parseInt(env.nodemailer.smtpPort || '587', 10),
  secure: env.nodemailer.smtpPort === '465', // true pour le port 465 (SSL)
  auth: {
    user: env.nodemailer.smtpUser,
    pass: env.nodemailer.smtpPass,
  },
});

// 2. Interface pour le contenu de l'email
interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// 3. Fonction d'envoi d'email de vérification
export const sendVerificationEmail = async (to: string, verificationUrl: string): Promise<void> => {
  const mailOptions: EmailOptions = {
    to,
    subject: 'Vérification de votre email - Plateforme Humanitaire',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Bienvenue sur notre plateforme !</h2>
        <p>Merci de vous être inscrit. Pour activer votre compte, veuillez vérifier votre adresse email en cliquant sur le lien ci-dessous :</p>
        
        <a href="${verificationUrl}" 
           style="display: inline-block; padding: 10px 20px; background-color: #3498db; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0;">
          Vérifier mon email
        </a>

        <p>Ce lien expirera dans 10 minutes.</p>
        <p style="font-size: 12px; color: #7f8c8d;">Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail({
      from: `"Plateforme Humanitaire" <${env.nodemailer.smtpUser}>`, // Nom + email
      ...mailOptions
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email:', error);
    throw new Error('Échec de l\'envoi de l\'email de vérification');
  }
};

// 4. Fonction pour l'envoi d'emails génériques (optionnelle)
export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    await transporter.sendMail({
      from: `"Plateforme Humanitaire" <${env.nodemailer.smtpUser}>`,
      ...options
    });
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send email');
  }
};

export const sendPasswordResetEmail = async (to: string, resetUrl: string): Promise<void> => {
  const mailOptions = {
    from: `"Plateforme Humanitaire" <${env.nodemailer.smtpUser}>`,
    to,
    subject: 'Réinitialisation de votre mot de passe',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Réinitialisation de mot de passe</h2>
        <p>Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le lien ci-dessous pour procéder :</p>
        
        <a href="${resetUrl}" 
           style="display: inline-block; padding: 10px 20px; background-color: #e74c3c; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0;">
          Réinitialiser mon mot de passe
        </a>

        <p>Ce lien expirera dans 15 minutes.</p>
        <p style="font-size: 12px; color: #7f8c8d;">Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Erreur envoi email réinitialisation:', error);
    throw new Error('Échec de l\'envoi de l\'email de réinitialisation');
  }
};

// Fonction d'envoi groupé inchangée
export const sendBulkEmail = async (recipients: string[], subject: string, html: string): Promise<void> => {
  if (recipients.length === 0) return;

  const mailOptions = {
    from: `"Plateforme Humanitaire" <${env.nodemailer.smtpUser}>`,
    bcc: recipients,
    subject,
    html,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Erreur envoi email groupé:', error);
    throw new Error('Échec de l\'envoi des emails groupés');
  }
};

// ==========================
// 1. Email pour les Superadmins (OCHA)
// ==========================
export const sendOchaDuplicationReportEmail = async (
  interventionTitle: string,
  zoneName: string,
  period: string,
  creatorOrg: string,
  overlappingData: { orgName: string; interventionTitle: string }[],
  recipients: string[]
): Promise<void> => {
  const subject = `📊 Rapport coordination – Doublon détecté (${zoneName})`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 750px; margin: 0 auto; padding: 25px; border: 1px solid #ddd; border-radius: 8px; background: #fafafa;">
      <h2 style="color: #2c3e50; text-align: center; margin-bottom: 20px;">
        🚨 Rapport de chevauchement – Coordination requise
      </h2>

      <p style="font-size: 15px; color: #333;">
        Une nouvelle intervention a été soumise par <strong>${creatorOrg}</strong> :
      </p>

      <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #e67e22; margin: 15px 0;">
        <p><strong>Intervention :</strong> ${interventionTitle}</p>
        <p><strong>Période :</strong> ${period}</p>
        <p><strong>Zone :</strong> ${zoneName}</p>
      </div>

      <h3 style="color: #2c3e50;">Organisations déjà actives :</h3>
      <ul style="padding-left: 18px; color: #444;">
        ${overlappingData.map(oi => `<li><strong>${oi.orgName}</strong> – "${oi.interventionTitle}"</li>`).join('')}
      </ul>

      <div style="background: #eef7ff; padding: 15px; border-left: 4px solid #3498db; margin-top: 25px;">
        <h4 style="margin: 0 0 10px 0;">Action recommandée :</h4>
        <p style="font-size: 14px;">
          Veuillez examiner ce chevauchement et, si nécessaire, convoquer une réunion de coordination inter-agences.
        </p>
      </div>

      <p style="font-size: 12px; color: #7f8c8d; text-align: center; margin-top: 25px;">
        Ce rapport est généré automatiquement par la plateforme humanitaire.
      </p>
    </div>
  `;

  await sendBulkEmail(recipients, subject, html);
};

// ==========================
// 2. Email pour les Admins des organisations tierces (ONG en chevauchement)
// ==========================
export const sendOrgDuplicationAlertEmail = async (
  interventionTitle: string,
  zoneName: string,
  period: string,
  creatorOrg: string,
  overlappingData: { orgName: string; interventionTitle: string }[],
  recipients: string[]
): Promise<void> => {
  const subject = `⚠️ Alerte intervention en chevauchement – ${zoneName}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 750px; margin: 0 auto; padding: 25px; border: 1px solid #ddd; border-radius: 8px; background: #ffffff;">
      <h2 style="color: #c0392b; text-align: center; margin-bottom: 20px;">
        ⚠️ Alerte : Intervention en chevauchement
      </h2>

      <p style="font-size: 15px; color: #333;">
        Une nouvelle intervention a été enregistrée par <strong>${creatorOrg}</strong> dans votre zone d’activité :
      </p>

      <div style="background: #fdf2f2; padding: 15px; border-left: 4px solid #c0392b; margin: 15px 0;">
        <p><strong>Intervention :</strong> ${interventionTitle}</p>
        <p><strong>Période :</strong> ${period}</p>
        <p><strong>Zone :</strong> ${zoneName}</p>
      </div>

      <h3 style="color: #2c3e50;">Impact sur vos activités :</h3>
      <ul style="padding-left: 18px; color: #444;">
        ${overlappingData.map(oi => `<li>Votre activité : <strong>${oi.interventionTitle}</strong> (${oi.orgName})</li>`).join('')}
      </ul>

      <div style="background: #eafaf1; padding: 15px; border-left: 4px solid #27ae60; margin-top: 25px;">
        <h4 style="margin: 0 0 10px 0;">Actions suggérées :</h4>
        <ol style="padding-left: 20px; font-size: 14px;">
          <li>Contacter <strong>${creatorOrg}</strong> pour clarifier les objectifs.</li>
          <li>Harmoniser vos plannings et éviter les doublons.</li>
          <li>Partager vos priorités et besoins spécifiques.</li>
        </ol>
      </div>

      <p style="font-size: 12px; color: #7f8c8d; text-align: center; margin-top: 25px;">
        Cette notification est générée automatiquement par la plateforme humanitaire.
      </p>
    </div>
  `;

  await sendBulkEmail(recipients, subject, html);
};

// ==========================
// 3. Email pour les Admins de l’organisation créatrice
// ==========================
export const sendCreatorDuplicationAlertEmail = async (
  interventionTitle: string,
  zoneName: string,
  period: string,
  overlappingData: { orgName: string; interventionTitle: string }[],
  recipients: string[]
): Promise<void> => {
  const subject = `ℹ️ Attention : chevauchement détecté dans ${zoneName}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 750px; margin: 0 auto; padding: 25px; border: 1px solid #ddd; border-radius: 8px; background: #fcfcfc;">
      <h2 style="color: #2980b9; text-align: center; margin-bottom: 20px;">
        ℹ️ Information : chevauchement potentiel détecté
      </h2>

      <p style="font-size: 15px; color: #333;">
        Votre organisation a planifié une intervention qui chevauche d’autres activités en cours dans la même zone :
      </p>

      <div style="background: #f4faff; padding: 15px; border-left: 4px solid #2980b9; margin: 15px 0;">
        <p><strong>Intervention :</strong> ${interventionTitle}</p>
        <p><strong>Période :</strong> ${period}</p>
        <p><strong>Zone :</strong> ${zoneName}</p>
      </div>

      <h3 style="color: #2c3e50;">Autres organisations présentes :</h3>
      <ul style="padding-left: 18px; color: #444;">
        ${overlappingData.map(oi => `<li><strong>${oi.orgName}</strong> – "${oi.interventionTitle}"</li>`).join('')}
      </ul>

      <div style="background: #fff8e1; padding: 15px; border-left: 4px solid #f39c12; margin-top: 25px;">
        <h4 style="margin: 0 0 10px 0;">Recommandations :</h4>
        <ol style="padding-left: 20px; font-size: 14px;">
          <li>Vérifier la pertinence de la planification.</li>
          <li>Contacter les organisations listées afin d’éviter les doublons.</li>
          <li>Mettre à jour vos informations sur la plateforme si nécessaire.</li>
        </ol>
      </div>

      <p style="font-size: 12px; color: #7f8c8d; text-align: center; margin-top: 25px;">
        Cet avertissement est généré automatiquement par la plateforme humanitaire.
      </p>
    </div>
  `;

  await sendBulkEmail(recipients, subject, html);
};
