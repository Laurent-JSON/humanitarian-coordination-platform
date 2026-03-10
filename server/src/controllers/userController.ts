import { Request, Response } from "express";
import { Organization, PrismaClient, Role, UserCredential, UserProfile } from "@prisma/client";
import bcrypt from "bcrypt";
import validator from "validator";

const prisma = new PrismaClient();

// Dans votre fichier de contrôleur (ex: users.controller.ts)

/**
 * GET /users/managers
 * Retourne les utilisateurs éligibles comme gestionnaires (exclut les 'user')
 * Seulement pour les membres de l'organisation de l'utilisateur connecté
 */
export const getEligibleManagers = async (req: Request, res: Response): Promise<void> => {
  const organizationId = req.user?.organizationId;

  if (!organizationId) {
    res.status(403).json({ message: "Organisation introuvable dans le token" });
    return;
  }

  try {
    const users = await prisma.userProfile.findMany({
      where: { 
        organizationId,
        userCredential: {
          role: { not: 'user' } // Exclure les utilisateurs avec rôle 'user'
        }
      },
      select: {
        id: true,
        fullName: true,
        profilePictureUrl: true,
        userCredential: {
          select: {
            role: true
          }
        }
      },
      orderBy: {
        fullName: 'asc'
      }
    });

    const formattedUsers = users.map(user => ({
      id: user.id,
      fullName: user.fullName || 'Nom non disponible',
      role: user.userCredential.role,
      profilePictureUrl: user.profilePictureUrl
    }));

    res.status(200).json(formattedUsers);
  } catch (error: any) {
    console.error("Erreur récupération gestionnaires:", error);
    res.status(500).json({ message: `Erreur serveur : ${error.message}` });
  }
};

/**
 * GET /users/organization-members
 * Retourne TOUS les membres de l'organisation avec tous les détails
 * Sans filtre de rôle
 */
export const getAllOrganizationMembers = async (req: Request, res: Response): Promise<void> => {
  const organizationId = req.user?.organizationId;

  if (!organizationId) {
    res.status(403).json({ message: "Organisation introuvable dans le token" });
    return;
  }

  try {
    const members = await prisma.userProfile.findMany({
      where: { organizationId },
      include: {
        userCredential: {
          select: {
            email: true,
            role: true,
            createdAt: true,
            lastLogin: true,
            isLocked: true,
            failedAttempts: true
          }
        },
        organization: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json(members);
  } catch (error: any) {
    console.error("Erreur récupération membres organisation:", error);
    res.status(500).json({ message: `Erreur serveur : ${error.message}` });
  }
};

/**
 * DELETE /users/:id
 * Supprime un utilisateur après vérifications :
 * - L'utilisateur qui supprime doit être admin de la même organisation
 * - L'utilisateur à supprimer ne doit pas être propriétaire de projets
 */
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const deleterOrgId = req.user?.organizationId;
  const deleterRole = req.user?.role;

  if (!deleterOrgId || deleterRole !== 'admin') {
    res.status(403).json({ message: "Accès refusé: droits insuffisants" });
    return;
  }

  try {
    // Vérifier que l'utilisateur à supprimer appartient à la même organisation
    const userToDelete = await prisma.userProfile.findUnique({
      where: { id: Number(id) },
      include: {
        organization: true,
        managedProjects: true,
        userCredential: true,
        attachmentsUploaded: true,
        notifications: true
      }
    });

    if (!userToDelete) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    if (userToDelete.organizationId !== deleterOrgId) {
      res.status(403).json({ message: "Accès refusé: organisation différente" });
      return;
    }

    if (userToDelete.managedProjects.length > 0) {
      res.status(400).json({ 
        message: "Impossible de supprimer: l'utilisateur est propriétaire de projets",
        projects: userToDelete.managedProjects.map(p => p.id)
      });
      return;
    }

    // Vérification supplémentaire des dépendances
    if (userToDelete.attachmentsUploaded.length > 0 || userToDelete.notifications.length > 0) {
      res.status(400).json({ 
        message: "Impossible de supprimer: l'utilisateur a des dépendances (pièces jointes ou notifications)",
        attachments: userToDelete.attachmentsUploaded.length,
        notifications: userToDelete.notifications.length
      });
      return;
    }

    // Nouvelle approche de suppression avec gestion explicite des dépendances
    await prisma.$transaction(async (tx) => {
      // 1. D'abord supprimer le profil utilisateur
      await tx.userProfile.delete({
        where: { id: Number(id) }
      });

      // 2. Puis supprimer les credentials
      await tx.userCredential.delete({
        where: { id: userToDelete.userCredentialId }
      });
    });

    res.status(200).json({ message: "Utilisateur supprimé avec succès" });
  } catch (error: any) {
    console.error("Erreur suppression utilisateur:", error);
    
    // Meilleur message d'erreur
    let errorMessage = "Erreur lors de la suppression";
    if (error.code === 'P2003') {
      errorMessage = "Impossible de supprimer: des dépendances existent encore";
    }

    res.status(500).json({ 
      message: errorMessage,
    });
  }
};

/**
 * PATCH /users/:id/role
 * Met à jour le rôle d'un utilisateur après vérifications :
 * - L'utilisateur qui modifie doit être admin de la même organisation
 * - Le nouveau rôle doit être valide
 */
export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { role } = req.body;
  const updaterOrgId = req.user?.organizationId;
  const updaterRole = req.user?.role;

  if (!updaterOrgId || updaterRole !== 'admin') {
    res.status(403).json({ message: "Accès refusé: droits insuffisants" });
    return;
  }

  // Validation du rôle
  if (!Object.values(Role).includes(role)) {
    res.status(400).json({ message: "Rôle invalide" });
    return;
  }

  try {
    // Vérifier que l'utilisateur à modifier appartient à la même organisation
    const userToUpdate = await prisma.userProfile.findUnique({
      where: { id: Number(id) },
      include: {
        organization: true,
        userCredential: true
      }
    });

    if (!userToUpdate) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    if (userToUpdate.organizationId !== updaterOrgId) {
      res.status(403).json({ message: "Accès refusé: organisation différente" });
      return;
    }

    // Mise à jour du rôle
    const updatedUser = await prisma.userCredential.update({
      where: { id: userToUpdate.userCredentialId },
      data: { role },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        profile: {
          select: {
            fullName: true,
            organization: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    res.status(200).json({
      message: "Rôle mis à jour avec succès",
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        fullName: updatedUser.profile?.fullName,
        organization: updatedUser.profile?.organization?.name
      }
    });
  } catch (error: any) {
    console.error("Erreur mise à jour rôle:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

/**
 * PATCH /users/:id/toggle-lock
 * Bascule le statut de verrouillage d'un utilisateur (lock/unlock)
 * Seuls les admins de la même organisation peuvent effectuer cette action
 */
export const toggleUserLockStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const adminOrgId = req.user?.organizationId;
  const adminRole = req.user?.role;

  // Vérification des permissions
  if (!adminOrgId || adminRole !== 'admin') {
    res.status(403).json({ message: "Accès refusé: droits insuffisants" });
    return;
  }

  try {
    // Récupérer l'utilisateur avec ses credentials et vérifier l'organisation
    const user = await prisma.userProfile.findUnique({
      where: { id: Number(id) },
      include: {
        userCredential: true,
        organization: true
      }
    });

    if (!user) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    if (user.organizationId !== adminOrgId) {
      res.status(403).json({ message: "Accès refusé: utilisateur d'une autre organisation" });
      return;
    }

    // Bascule du statut isLocked
    const newLockStatus = !user.userCredential.isLocked;
    const actionMessage = newLockStatus 
      ? "Compte utilisateur verrouillé avec succès" 
      : "Compte utilisateur déverrouillé avec succès";

    // Réinitialiser aussi les tentatives échouées si on déverrouille
    const updatedCredential = await prisma.userCredential.update({
      where: { id: user.userCredentialId },
      data: { 
        isLocked: newLockStatus,
        failedAttempts: newLockStatus ? user.userCredential.failedAttempts : 0 // Reset si déverrouillage
      },
      select: {
        id: true,
        email: true,
        isLocked: true,
        failedAttempts: true,
        profile: {
          select: {
            fullName: true
          }
        }
      }
    });

    res.status(200).json({
      message: actionMessage,
      user: {
        id: updatedCredential.id,
        email: updatedCredential.email,
        fullName: updatedCredential.profile?.fullName,
        isLocked: updatedCredential.isLocked,
        failedAttempts: updatedCredential.failedAttempts
      }
    });

  } catch (error: any) {
    console.error("Erreur changement statut verrouillage:", error);
    res.status(500).json({ 
      message: "Erreur serveur lors du changement de statut",
    });
  }
};

/**
 * GET /users/me
 * Retourne toutes les informations disponibles de l'utilisateur connecté
 * Inclut les données de profil, organisation, projets gérés, notifications, etc.
 */
export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const profileId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  
  if (!userId || !profileId || !organizationId) {
    res.status(401).json({ message: "Informations utilisateur incomplètes dans le token" });
    return;
  }

  try {
    const user = await prisma.userProfile.findUnique({
      where: { id: profileId },
      include: {
        // Informations d'authentification
        userCredential: {
          select: {
            email: true,
            username: true,
            role: true,
            lastLogin: true,
            isLocked: true,
            failedAttempts: true,
            createdAt: true,
            updatedAt: true
          }
        },
        // Organisation
        organization: {
          select: {
            id: true,
            name: true,
            type: true,
            description: true,
            address: true,
            status: true,
            codeAcces: true,
            createdAt: true,
            updatedAt: true
          }
        },
        // Projets gérés
        managedProjects: {
          select: {
            id: true,
            title: true,
            description: true,
            startDate: true,
            endDate: true,
            createdAt: true,
            interventions: {
              select: {
                id: true,
                title: true,
                status: true
              },
              take: 5 // Limite les interventions retournées
            }
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 5 // Limite les projets retournés
        },
        // Pièces jointes uploadées
        attachmentsUploaded: {
          select: {
            id: true,
            fileName: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 5
        },
        // Notifications récentes
        notifications: {
          where: {
            isRead: false
          },
          select: {
            id: true,
            type: true,
            title: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 10
        }
      }
    });

    if (!user) {
      res.status(404).json({ message: "Profil utilisateur introuvable" });
      return;
    }

    // Récupère les statistiques supplémentaires
    const stats = await prisma.$transaction([
      prisma.project.count({
        where: { projectOwnerId: profileId }
      }),
      prisma.intervention.count({
        where: { project: { projectOwnerId: profileId } }
      }),
      prisma.notification.count({
        where: { userId: profileId, isRead: false }
      })
    ]);

    const formattedUser = {
      // Informations de base
      id: user.id,
      credentials: {
        userId: userId,
        username: user.userCredential.username,
        email: user.userCredential.email,
        role: user.userCredential.role,
        accountStatus: {
          isLocked: user.userCredential.isLocked,
          failedAttempts: user.userCredential.failedAttempts,
          lastLogin: user.userCredential.lastLogin
        },
        dates: {
          createdAt: user.userCredential.createdAt,
          updatedAt: user.userCredential.updatedAt
        }
      },
      // Profil
      profile: {
        fullName: user.fullName,
        phone: user.phone,
        address: user.address,
        profilePictureUrl: user.profilePictureUrl,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      // Organisation
      organization: user.organization,
      // Statistiques
      stats: {
        projectsManaged: stats[0],
        interventions: stats[1],
        unreadNotifications: stats[2]
      },
      // Projets récents
      recentProjects: user.managedProjects.map(project => ({
        ...project,
        interventionsCount: project.interventions.length
      })),
      // Pièces jointes récentes
      recentAttachments: user.attachmentsUploaded,
      // Notifications non lues
      unreadNotifications: user.notifications
    };

    res.status(200).json(formattedUser);
  } catch (error: any) {
    console.error("Erreur récupération utilisateur:", error);
    res.status(500).json({ 
      message: "Erreur serveur lors de la récupération des informations utilisateur",
    });
  }
};

/**
 * PATCH /users/change-password
 * Modifie le mot de passe de l'utilisateur connecté avec validation renforcée
 */
export const changePassword = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    res.status(400).json({ message: "Tous les champs sont requis" });
    return;
  }

  if (newPassword !== confirmPassword) {
    res.status(400).json({ message: "La confirmation ne correspond pas au nouveau mot de passe" });
    return;
  }

  if (newPassword === currentPassword) {
    res.status(400).json({ message: "Le nouveau mot de passe doit être différent de l'actuel" });
    return;
  }

  const passwordOptions = {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  };

  if (!validator.isStrongPassword(newPassword, passwordOptions)) {
    res.status(400).json({
      message: "Le mot de passe n'est pas assez fort",
      requirements: {
        ...passwordOptions,
        description: "Doit contenir au moins 1 majuscule, 1 minuscule, 1 chiffre et 1 caractère spécial"
      }
    });
    return;
  }

  try {
    const user = await prisma.userCredential.findUnique({
      where: { id: userId },
      select: { id: true, password: true, failedAttempts: true, isLocked: true, refreshToken: true }
    });

    if (!user) {
      res.status(404).json({ message: "Utilisateur introuvable" });
      return;
    }

    // Si déjà verrouillé → déconnexion forcée
    if (user.isLocked) {
      await prisma.userCredential.update({
        where: { id: userId },
        data: { refreshToken: null }
      });

      res.clearCookie("jwt", { httpOnly: true, sameSite: "none", secure: true });
      res.status(403).json({ message: "Compte verrouillé. Vous avez été déconnecté." });
      return;
    }

    // Vérification ancien mot de passe
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      const updatedUser = await prisma.userCredential.update({
        where: { id: userId },
        data: {
          failedAttempts: user.failedAttempts + 1,
          isLocked: user.failedAttempts + 1 >= 5
        },
        select: { failedAttempts: true, isLocked: true }
      });

      if (updatedUser.isLocked) {
        // Déconnexion forcée après verrouillage
        await prisma.userCredential.update({
          where: { id: userId },
          data: { refreshToken: null }
        });

        res.clearCookie("jwt", { httpOnly: true, sameSite: "none", secure: true });
        res.status(403).json({ message: "Compte verrouillé après trop de tentatives. Vous avez été déconnecté." });
      } else {
        res.status(400).json({
          message: "Mot de passe actuel incorrect",
          attemptsLeft: 5 - updatedUser.failedAttempts
        });
      }
      return;
    }

    // Si mot de passe correct → reset compteur
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.userCredential.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        failedAttempts: 0,
        updatedAt: new Date()
      }
    });

    res.status(200).json({ message: "Mot de passe mis à jour avec succès" });

  } catch (error) {
    console.error("Erreur changement mot de passe:", error);
    res.status(500).json({ message: "Erreur lors du changement de mot de passe" });
  }
};

/**
 * PATCH /users/update-profile
 * Met à jour les informations du profil utilisateur, credentials et organisation de manière atomique
 * Les champs sont optionnels - seuls les champs fournis seront mis à jour
 */
export const updateUserProfile = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const profileId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const userRole = req.user?.role;

  // Données pouvant être mises à jour
  const {
    email,
    username,
    fullName,
    phone,
    address,
    organizationName,
    organizationDescription,
    organizationAddress
  } = req.body;

  if (!userId || !profileId || !organizationId) {
    res.status(401).json({ message: "Informations utilisateur incomplètes dans le token" });
    return;
  }

  try {
    // Vérifier d'abord que l'utilisateur existe
    const user = await prisma.userProfile.findUnique({
      where: { id: profileId },
      include: {
        userCredential: true,
        organization: true
      }
    });

    if (!user) {
      res.status(404).json({ message: "Profil utilisateur introuvable" });
      return;
    }

    // Validation des données
    if (email && !validator.isEmail(email)) {
      res.status(400).json({ message: "Format d'email invalide" });
      return;
    }

    if (username && validator.isEmpty(username.trim())) {
      res.status(400).json({ message: "Le nom d'utilisateur ne peut pas être vide" });
      return;
    }

    // Seuls les admins peuvent modifier les infos de l'organisation
    const canUpdateOrg = userRole === 'admin' || userRole === 'superadmin';
    if ((organizationName || organizationDescription || organizationAddress) && !canUpdateOrg) {
      res.status(403).json({ message: "Droits insuffisants pour modifier les informations de l'organisation" });
      return;
    }

    // Transaction Prisma pour garantir l'atomicité
    const updatedData = await prisma.$transaction(async (tx) => {
      // 1. Mise à jour des credentials (si champs fournis)
      const credentialUpdates: Partial<UserCredential> = {};
      if (email) credentialUpdates.email = email;
      if (username) credentialUpdates.username = username;

      let updatedCredential;
      if (Object.keys(credentialUpdates).length > 0) {
        updatedCredential = await tx.userCredential.update({
          where: { id: userId },
          data: credentialUpdates,
          select: { email: true, username: true }
        });
      }

      // 2. Mise à jour du profil utilisateur (si champs fournis)
      const profileUpdates: Partial<UserProfile> = {};
      if (fullName) profileUpdates.fullName = fullName;
      if (phone) profileUpdates.phone = phone;
      if (address) profileUpdates.address = address;

      let updatedProfile;
      if (Object.keys(profileUpdates).length > 0) {
        updatedProfile = await tx.userProfile.update({
          where: { id: profileId },
          data: profileUpdates,
          select: { fullName: true, phone: true, address: true }
        });
      }

      // 3. Mise à jour de l'organisation (si champs fournis et permissions)
      const orgUpdates: Partial<Organization> = {};
      if (organizationName) orgUpdates.name = organizationName;
      if (organizationDescription) orgUpdates.description = organizationDescription;
      if (organizationAddress) orgUpdates.address = organizationAddress;

      let updatedOrganization;
      if (canUpdateOrg && Object.keys(orgUpdates).length > 0) {
        updatedOrganization = await tx.organization.update({
          where: { id: organizationId },
          data: orgUpdates,
          select: { name: true, description: true, address: true }
        });
      }

      return {
        credentials: updatedCredential || { email: user.userCredential.email, username: user.userCredential.username },
        profile: updatedProfile || { fullName: user.fullName, phone: user.phone, address: user.address },
        organization: updatedOrganization || { 
          name: user.organization.name, 
          description: user.organization.description, 
          address: user.organization.address 
        }
      };
    });

    res.status(200).json({
      message: "Profil mis à jour avec succès",
      data: updatedData
    });

  } catch (error: any) {
    console.error("Erreur mise à jour profil:", error);

    // Gestion spécifique des erreurs de contrainte unique
    if (error.code === 'P2002') {
      const target = error.meta?.target;
      if (target.includes('email')) {
        res.status(400).json({ message: "Cet email est déjà utilisé" });
        return;
      }
      if (target.includes('username')) {
        res.status(400).json({ message: "Ce nom d'utilisateur est déjà pris" });
        return;
      }
    }

    res.status(500).json({ 
      message: "Erreur serveur lors de la mise à jour du profil",
    });
  }
};

