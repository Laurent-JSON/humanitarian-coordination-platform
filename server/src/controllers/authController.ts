import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import validator from "validator";
import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
import jwt, { JwtPayload, VerifyErrors } from "jsonwebtoken";
import env from "../config/env";
import { ROLES_LIST } from "../config/roles_list";
import { sendVerificationEmail, sendPasswordResetEmail } from "../utils/email";

const prisma = new PrismaClient();

export const handleSignin = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: "Le nom d'utilisateur et le mot de passe sont requis" });
    return;
  }

  try {
    const user = await prisma.userCredential.findUnique({
      where: { username },
      include: { 
        profile: {
          include: {
            organization: true // Inclure l'organisation pour vérifier son statut
          }
        } 
      }
    });

    if (!user) {
      res.status(401).json({ error: "Identifiants invalides" });
      return;
    }

    if (user.isLocked) {
      res.status(403).json({ error: "Compte verrouillé. Veuillez contacter le support." });
      return;
    }

    // Vérifier si l'organisation est active
    if (user.profile?.organization?.status === 'suspended') {
      res.status(403).json({ 
        error: "Compte organisation suspendu. Veuillez contacter votre administrateur." 
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await prisma.userCredential.update({
        where: { id: user.id },
        data: {
          failedAttempts: user.failedAttempts + 1,
          isLocked: user.failedAttempts + 1 >= 5
        }
      });
      
      const remainingAttempts = 5 - (user.failedAttempts + 1);
      const errorMessage = remainingAttempts > 0 
        ? `Identifiants invalides. ${remainingAttempts} tentative(s) restante(s).`
        : "Compte verrouillé après plusieurs tentatives échouées. Veuillez contacter le support.";
      
      res.status(401).json({ error: errorMessage });
      return;
    }

    await prisma.userCredential.update({
      where: { id: user.id },
      data: {
        failedAttempts: 0,
        lastLogin: new Date()
      }
    });

    const accessToken = jwt.sign(
      {
        UserInfo: {
          userId: user.id,
          username: user.username,
          role: user.role,
          profileId: user.profile?.id,
          organizationId: user.profile?.organizationId,
          organizationStatus: user.profile?.organization?.status
        }
      },
      env.tokens.accessTokenSecret,
      { expiresIn: "15min" }
    );

    const refreshToken = jwt.sign(
      { username: user.username },
      env.tokens.refreshTokenSecret,
      { expiresIn: "7d" }
    );

    await prisma.userCredential.update({
      where: { id: user.id },
      data: { refreshToken }
    });

    res.cookie("jwt", refreshToken, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const roleCode = ROLES_LIST[user.role as keyof typeof ROLES_LIST];

    res.json({
      role: roleCode,
      accessToken,
      organizationStatus: user.profile?.organization?.status
    });

  } catch (error: any) {
    console.error("Erreur de connexion:", error);
    res.status(500).json({ error: error.message || "Échec de la connexion" });
  }
};

export const handleSignout = async (req: Request, res: Response): Promise<void> => {
  const cookies = req.cookies;
  
  // Si pas de cookie JWT, retourner No Content
  if (!cookies?.jwt) {
    res.sendStatus(204);
    return;
  }

  const refreshToken = cookies.jwt;

  try {
    // 1. Vérifier si le refreshToken existe en base
    const user = await prisma.userCredential.findFirst({
      where: { refreshToken }
    });

    // 2. Effacer le cookie même si token invalide
    res.clearCookie('jwt', { 
      httpOnly: true, 
      sameSite: 'none', 
      secure: true 
    });

    // 3. Si token valide, le supprimer en base
    if (user) {
      await prisma.userCredential.update({
        where: { id: user.id },
        data: { refreshToken: null }
      });
    }

    res.sendStatus(204);
  } catch (error: any) {
    console.error('Signout error:', error);
    res.status(500).json({ error: error.message || 'Logout failed' });
  }
};

export const handleRefreshToken = async (req: Request, res: Response): Promise<void> => {
  const cookies = req.cookies;

  if (!cookies?.jwt) {
    res.status(401).json({ error: "Accès restreint. Connectez-vous pour contribuer à la coordination des secours en Ituri." });
    return;
  }

  const refreshToken = cookies.jwt;

  try {
    const user = await prisma.userCredential.findFirst({
      where: { refreshToken },
      include: { profile: true }
    });

    if (!user) {
      res.clearCookie("jwt", {
        httpOnly: true,
        sameSite: "none",
        secure: true
      });
      res.status(403).json({ error: "Session expired. Please log in again." });
      return;
    }

    jwt.verify(
      refreshToken,
      env.tokens.refreshTokenSecret,
      (err: jwt.VerifyErrors | null, decoded: any) => {
        if (err || user.username !== decoded?.username) {
          res.status(403).json({ error: err?.message || "Invalid token" });
          return;
        }

        const accessToken = jwt.sign(
          {
            UserInfo: {
              userId: user.id,
              username: user.username,
              role: user.role,
              profileId: user.profile?.id,
              organizationId: user.profile?.organizationId
            }
          },
          env.tokens.accessTokenSecret,
          { expiresIn: "15min" }
        );

        const roleCode = ROLES_LIST[user.role as keyof typeof ROLES_LIST];
        res.json({
          role: roleCode,
          accessToken
        });
      }
    );
  } catch (error: any) {
    console.error("Refresh token error:", error);
    res.status(500).json({ error: error.message || "Token refresh failed" });
  }
};

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  const { username, email, password, organizationCode } = req.body;

  try {
    // 1. Validation des champs
    if (!username || !email || !password || !organizationCode) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    if (!validator.isEmail(email)) {
      res.status(400).json({ error: "Invalid email format" });
      return;
    }

    if (!validator.isStrongPassword(password)) {
      res.status(400).json({ 
        error: "Password must be at least 8 characters with uppercase, lowercase, number and symbol"
      });
      return;
    }

    // 2. Vérification de l'unicité
    const existingUser = await prisma.userCredential.findFirst({
      where: {
        OR: [{ email }, { username }]
      }
    });

    if (existingUser) {
      const message = existingUser.email === email 
        ? "Email already in use" 
        : "Username already taken";
      res.status(409).json({ error: message });
      return;
    }

    // 3. Vérification de l'organisation
    const organization = await prisma.organization.findUnique({
      where: { codeAcces: organizationCode }
    });

    if (!organization) {
      res.status(404).json({ error: "Invalid organization code" });
      return;
    }

    // 4. Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Création du token de vérification
    const verificationToken = jwt.sign(
      {
        username,
        email,
        password: hashedPassword,
        organizationId: organization.id
      },
      env.tokens.jwtSecret,
      { expiresIn: '10m' } // Token expire après 10 minutes
    );

    // 6. Envoi de l'email
    const verificationUrl = `${env.baseURL}/auth/verify-email?token=${verificationToken}`;
    await sendVerificationEmail(email, verificationUrl);

    res.status(200).json({
      message: "Verification email sent. Please check your inbox." 
    });

  } catch (error: any) {
    console.error("Registration error:", error);
    res.status(500).json({ 
      error: error.message || "Registration failed. Please try again." 
    });
  }
};


export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  const { token } = req.query;
  const { fullName, phone, address } = req.body; // Nouveaux champs

  try {
    // 1. Vérification du token
    const decoded = jwt.verify(token as string, env.tokens.jwtSecret) as {
      username: string;
      email: string;
      password: string;
      organizationId: number;
    };

    // 2. Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.userCredential.findFirst({
      where: { email: decoded.email }
    });

    if (existingUser) {
      res.status(409).json({
        error: 'Email déjà vérifié',
        code: 'EMAIL_ALREADY_VERIFIED'
      });
      return;
    }

    // 3. Validation des données du profil
    if (!fullName) {
      res.status(400).json({ error: 'Le nom complet est requis' });
      return;
    }

    // 4. Déterminer le rôle à attribuer
    // Règle : si l'organisation.type === COORDINATOR => superadmin
    // sinon si aucun profil existant pour cette organisation => admin
    // sinon => user
    const organization = await prisma.organization.findUnique({
      where: { id: decoded.organizationId }
    });

    let roleToCreate: 'user' | 'manager' | 'admin' | 'superadmin' = 'user';

    if (organization?.type === 'COORDINATOR') {
      roleToCreate = 'superadmin';
    } else {
      const existingProfilesCount = await prisma.userProfile.count({
        where: { organizationId: decoded.organizationId }
      });
      roleToCreate = existingProfilesCount === 0 ? 'admin' : 'user';
    }

    // 5. Création du compte COMPLET en transaction
    const result = await prisma.$transaction(async (prisma) => {
      // Création des credentials avec le rôle déterminé
      const userCredential = await prisma.userCredential.create({
        data: {
          username: decoded.username,
          email: decoded.email,
          password: decoded.password,
          role: roleToCreate,
        }
      });

      // Création du profil COMPLET
      await prisma.userProfile.create({
        data: {
          userCredentialId: userCredential.id,
          organizationId: decoded.organizationId,
          fullName,
          phone: phone || '',
          address: address || ''
        }
      });

      return userCredential;
    });

    // 6. Génération des tokens de session
    const accessToken = jwt.sign(
      {
        UserInfo: {
          userId: result.id,
          username: result.username,
          role: result.role
        }
      },
      env.tokens.accessTokenSecret,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { username: result.username },
      env.tokens.refreshTokenSecret,
      { expiresIn: '7d' }
    );

    // 7. Mise à jour du refreshToken en base
    await prisma.userCredential.update({
      where: { id: result.id },
      data: { refreshToken }
    });

    // 8. Réponse finale
    res.cookie('jwt', refreshToken, {
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      message: 'Compte activé et profil complété',
      accessToken,
      profileComplete: true,
      role: result.role // optionnel : renvoyer le rôle créé
    });

  } catch (error: any) {
    console.error('Erreur:', error);

    if (error.name === 'TokenExpiredError') {
      res.status(401).json({ error: 'Lien expiré' });
    } else {
      res.status(400).json({ error: 'Token invalide' });
    }
  }
};


// export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
//   const { token } = req.query;
//   const { fullName, phone, address } = req.body; // Nouveaux champs

//   try {
//     // 1. Vérification du token
//     const decoded = jwt.verify(token as string, env.tokens.jwtSecret) as {
//       username: string;
//       email: string;
//       password: string;
//       organizationId: number;
//     };

//     // 2. Vérifier si l'utilisateur existe déjà
//     const existingUser = await prisma.userCredential.findFirst({
//       where: { email: decoded.email }
//     });

//     if (existingUser) {
//       res.status(409).json({ 
//         error: 'Email déjà vérifié',
//         code: 'EMAIL_ALREADY_VERIFIED'
//       });
//       return;
//     }

//     // 3. Validation des données du profil
//     if (!fullName) {
//       res.status(400).json({ error: 'Le nom complet est requis' });
//       return;
//     }

//     // 4. Création du compte COMPLET en transaction
//     const result = await prisma.$transaction(async (prisma) => {
//       // Création des credentials
//       const userCredential = await prisma.userCredential.create({
//         data: {
//           username: decoded.username,
//           email: decoded.email,
//           password: decoded.password,
//           role: 'user',
//         }
//       });

//       // Création du profil COMPLET
//       await prisma.userProfile.create({
//         data: {
//           userCredentialId: userCredential.id,
//           organizationId: decoded.organizationId,
//           fullName,
//           phone: phone || '',
//           address: address || ''
//         }
//       });

//       return userCredential;
//     });

//     // 5. Génération des tokens de session
//     const accessToken = jwt.sign(
//       {
//         UserInfo: {
//           userId: result.id,
//           username: result.username,
//           role: result.role
//         }
//       },
//       env.tokens.accessTokenSecret,
//       { expiresIn: '15m' }
//     );

//     const refreshToken = jwt.sign(
//       { username: result.username },
//       env.tokens.refreshTokenSecret,
//       { expiresIn: '7d' }
//     );

//     // 6. Mise à jour du refreshToken en base
//     await prisma.userCredential.update({
//       where: { id: result.id },
//       data: { refreshToken }
//     });

//     // 7. Réponse finale
//     res.cookie('jwt', refreshToken, {
//       httpOnly: true,
//       sameSite: 'none',
//       secure: true,
//       maxAge: 7 * 24 * 60 * 60 * 1000
//     });

//     res.status(200).json({
//       message: 'Compte activé et profil complété',
//       accessToken,
//       profileComplete: true
//     });

//   } catch (error: any) {
//     console.error('Erreur:', error);
    
//     if (error.name === 'TokenExpiredError') {
//       res.status(401).json({ error: 'Lien expiré' });
//     } else {
//       res.status(400).json({ error: 'Token invalide' });
//     }
//   }
// };

export const requestPasswordReset = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;

  try {
    // 1. Validation
    if (!email || !validator.isEmail(email)) {
      res.status(400).json({ error: 'Email invalide' });
      return;
    }

    // 2. Vérifier si l'utilisateur existe
    const user = await prisma.userCredential.findUnique({
      where: { email }
    });

    if (!user) {
      // Ne pas révéler que l'email n'existe pas
      res.status(200).json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé' });
      return;
    }

    // 3. Générer un token de réinitialisation
    const resetToken = jwt.sign(
      { userId: user.id },
      env.tokens.jwtSecret,
      { expiresIn: '15m' }
    );

    // 4. Envoyer l'email
    const resetUrl = `${env.baseURL}/auth/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail(email, resetUrl);

    res.status(200).json({ 
      message: 'Lien de réinitialisation envoyé (valide 15 minutes)' 
    });

  } catch (error: any) {
    console.error('Erreur de demande de réinitialisation:', error);
    res.status(500).json({ error: "Erreur lors de la demande de réinitialisation" });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const { token } = req.query;
  const { newPassword } = req.body;

  try {
    // 1. Vérification du token
    const decoded = jwt.verify(token as string, env.tokens.jwtSecret) as {
      userId: number;
    };

    // 2. Validation du mot de passe
    if (!validator.isStrongPassword(newPassword)) {
      res.status(400).json({ 
        error: "Le mot de passe doit contenir au moins 8 caractères avec majuscules, minuscules, chiffres et symboles"
      });
      return;
    }

    // 3. Hash du nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4. Mise à jour en base de données
    await prisma.userCredential.update({
      where: { id: decoded.userId },
      data: { 
        password: hashedPassword,
        refreshToken: null // Invalider tous les tokens existants
      }
    });

    res.status(200).json({ 
      message: 'Mot de passe réinitialisé avec succès' 
    });

  } catch (error: any) {
    console.error('Erreur de réinitialisation:', error);
    
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({ 
        error: 'Lien expiré. Veuillez refaire une demande.',
        code: 'RESET_TOKEN_EXPIRED'
      });
    } else {
      res.status(400).json({ 
        error: 'Lien invalide',
        code: 'INVALID_RESET_TOKEN'
      });
    }
  }
};