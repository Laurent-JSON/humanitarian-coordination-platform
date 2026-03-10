import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Récupérer les notifications d'une intervention
export const getInterventionNotifications = async (req: Request, res: Response): Promise<void> => {
  const { interventionId } = req.params;
  const userRole = req.user?.role;
  const userOrgId = req.user?.organizationId;
  const userId = req.user?.profileId;

  if (!userId || !userOrgId) {
    res.status(403).json({ message: "Accès non autorisé" });
    return;
  }

  try {
    // 1. Vérifier que l'intervention existe et appartient à l'organisation
    const intervention = await prisma.intervention.findUnique({
      where: { id: Number(interventionId) },
      include: {
        project: {
          select: {
            organizationId: true,
            projectOwnerId: true
          }
        }
      }
    });

    if (!intervention) {
      res.status(404).json({ message: "Intervention introuvable" });
      return;
    }

    // 2. Vérifier les permissions
    const isAdmin = userRole === "admin" || userRole === "superadmin";
    const isManager = userRole === "manager";
    const isOwner = intervention.project.projectOwnerId === userId;

    if (!isAdmin && intervention.project.organizationId !== userOrgId) {
      res.status(403).json({ message: "Cette intervention n'appartient pas à votre organisation" });
      return;
    }

    // Construire le filtre en fonction du rôle
    let whereClause: any = { interventionId: Number(interventionId) };

    if (isAdmin) {
      // Admin voit toutes les notifications de l'org
      whereClause.OR = [
        { organizationId: userOrgId },
        { userId: userId } // Ses propres notifications même si pas liées à l'org
      ];
    } else if (isManager && isOwner) {
      // Manager/owner voit les notifs de son projet
      whereClause.OR = [
        { userId: userId },
        { interventionId: Number(interventionId) }
      ];
    } else {
      // User normal ne voit que ses propres notifications
      whereClause.userId = userId;
    }

    const notifications = await prisma.notification.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json(notifications);
  } catch (error: any) {
    console.error("Erreur récupération notifications:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Marquer une notification comme lue
export const markInterventionNotificationAsRead = async (req: Request, res: Response): Promise<void> => {
  const { notificationId } = req.params;
  const userId = req.user?.profileId;
  const userOrgId = req.user?.organizationId;
  const userRole = req.user?.role;

  if (!userId || !userOrgId) {
    res.status(403).json({ message: "Accès non autorisé" });
    return;
  }

  try {
    // 1. Vérifier que la notification existe et que l'utilisateur y a accès
    const notification = await prisma.notification.findUnique({
      where: { id: Number(notificationId) },
      include: {
        intervention: {
          include: {
            project: {
              select: {
                organizationId: true,
                projectOwnerId: true
              }
            }
          }
        }
      }
    });

    if (!notification) {
      res.status(404).json({ message: "Notification introuvable" });
      return;
    }

    // 2. Vérifier les permissions
    const isAdmin = userRole === "admin" || userRole === "superadmin";
    const isOwner = notification.intervention?.project.projectOwnerId === userId;
    const isUserNotification = notification.userId === userId;

    if (!isAdmin && !isOwner && !isUserNotification) {
      res.status(403).json({ message: "Droits insuffisants pour modifier cette notification" });
      return;
    }

    // 3. Mise à jour
    const updatedNotification = await prisma.notification.update({
      where: { id: Number(notificationId) },
      data: { isRead: true },
      select: {
        id: true,
        title: true,
        isRead: true,
        createdAt: true
      }
    });

    res.status(200).json({
      message: "Notification marquée comme lue",
      notification: updatedNotification
    });
  } catch (error: any) {
    console.error("Erreur marquage notification:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Marquer toutes les notifications comme lues
export const markAllInterventionNotificationsAsRead = async (req: Request, res: Response): Promise<void> => {
  const { interventionId } = req.params;
  const userId = req.user?.profileId;
  const userOrgId = req.user?.organizationId;
  const userRole = req.user?.role;

  if (!userId || !userOrgId) {
    res.status(403).json({ message: "Accès non autorisé" });
    return;
  }

  try {
    // 1. Vérifier que l'intervention existe et appartient à l'org
    const intervention = await prisma.intervention.findUnique({
      where: { id: Number(interventionId) },
      include: {
        project: {
          select: {
            organizationId: true,
            projectOwnerId: true
          }
        }
      }
    });

    if (!intervention) {
      res.status(404).json({ message: "Intervention introuvable" });
      return;
    }

    // 2. Vérifier les permissions
    const isAdmin = userRole === "admin" || userRole === "superadmin";
    const isOwner = intervention.project.projectOwnerId === userId;

    if (!isAdmin && intervention.project.organizationId !== userOrgId) {
      res.status(403).json({ message: "Cette intervention n'appartient pas à votre organisation" });
      return;
    }

    // 3. Construire le filtre
    let whereClause: any = {
      interventionId: Number(interventionId),
      isRead: false
    };

    if (!isAdmin && !isOwner) {
      whereClause.userId = userId;
    } else if (isOwner) {
      whereClause.OR = [
        { userId: userId },
        { interventionId: Number(interventionId) }
      ];
    }

    // 4. Mise à jour en masse
    const { count } = await prisma.notification.updateMany({
      where: whereClause,
      data: { isRead: true }
    });

    res.status(200).json({
      message: `${count} notification(s) marquée(s) comme lue(s)`,
      count
    });
  } catch (error: any) {
    console.error("Erreur marquage notifications:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Supprimer une notification
export const deleteInterventionNotification = async (req: Request, res: Response): Promise<void> => {
  const { notificationId } = req.params;
  const userId = req.user?.profileId;
  const userOrgId = req.user?.organizationId;
  const userRole = req.user?.role;

  if (!userId || !userOrgId) {
    res.status(403).json({ message: "Accès non autorisé" });
    return;
  }

  try {
    // 1. Vérifier que la notification existe et que l'utilisateur y a accès
    const notification = await prisma.notification.findUnique({
      where: { id: Number(notificationId) },
      include: {
        intervention: {
          include: {
            project: {
              select: {
                organizationId: true,
                projectOwnerId: true
              }
            }
          }
        }
      }
    });

    if (!notification) {
      res.status(404).json({ message: "Notification introuvable" });
      return;
    }

    // 2. Vérifier les permissions
    const isAdmin = userRole === "admin" || userRole === "superadmin";
    const isOwner = notification.intervention?.project.projectOwnerId === userId;
    const isUserNotification = notification.userId === userId;

    if (!isAdmin && !isOwner && !isUserNotification) {
      res.status(403).json({ message: "Droits insuffisants pour supprimer cette notification" });
      return;
    }

    // 3. Suppression
    await prisma.notification.delete({
      where: { id: Number(notificationId) }
    });

    res.status(204).send(); // 204 No Content pour les suppressions réussies
  } catch (error: any) {
    console.error("Erreur suppression notification:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Supprimer toutes les notifications d'une intervention
export const deleteAllInterventionNotifications = async (req: Request, res: Response): Promise<void> => {
  const { interventionId } = req.params;
  const userId = req.user?.profileId;
  const userOrgId = req.user?.organizationId;
  const userRole = req.user?.role;

  if (!userId || !userOrgId) {
    res.status(403).json({ message: "Accès non autorisé" });
    return;
  }

  try {
    // 1. Vérifier que l'intervention existe et appartient à l'org
    const intervention = await prisma.intervention.findUnique({
      where: { id: Number(interventionId) },
      include: {
        project: {
          select: {
            organizationId: true,
            projectOwnerId: true
          }
        }
      }
    });

    if (!intervention) {
      res.status(404).json({ message: "Intervention introuvable" });
      return;
    }

    // 2. Vérifier les permissions
    const isAdmin = userRole === "admin" || userRole === "superadmin";
    const isOwner = intervention.project.projectOwnerId === userId;

    if (!isAdmin && intervention.project.organizationId !== userOrgId) {
      res.status(403).json({ message: "Cette intervention n'appartient pas à votre organisation" });
      return;
    }

    // 3. Construire le filtre
    let whereClause: any = {
      interventionId: Number(interventionId)
    };

    if (!isAdmin && !isOwner) {
      whereClause.userId = userId;
    } else if (isOwner) {
      whereClause.OR = [
        { userId: userId },
        { interventionId: Number(interventionId) }
      ];
    }

    // 4. Suppression en masse
    const { count } = await prisma.notification.deleteMany({
      where: whereClause
    });

    res.status(200).json({
      message: `${count} notification(s) supprimée(s)`,
      count
    });
  } catch (error: any) {
    console.error("Erreur suppression notifications:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};
