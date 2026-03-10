import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * GET /projects
 * Retourne les projets avec :
 * - ?all=true : Tous les projets sans filtre d'organisation
 * - Par défaut : Seulement les projets de l'organisation de l'utilisateur
 */
export const getProjects = async (req: Request, res: Response): Promise<void> => {
  const organizationId = req.user?.organizationId;
  const showAll = req.query.all === 'true';

  if (!showAll && !organizationId) {
    res.status(403).json({ message: "Organisation introuvable dans le token" });
    return;
  }

  try {
    const projects = await prisma.project.findMany({
      where: showAll ? {} : { organizationId }, // Seule modification réelle
      include: {
        projectOwner: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
            phone: true,
            address: true,
            userCredential: {
              select: {
                username: true,
                email: true
              }
            }
          }
        },
        interventions: {
          select: {
            id: true,
            status: true,
            priorityLevel: true,
            startDate: true,
            endDate: true,
            zone: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Fonction pour déterminer les 4 derniers mois pertinents
    const getLastFourMonths = () => {
      const months = [];
      for (let i = 0; i < 4; i++) {
        const date = new Date(currentYear, currentMonth - i, 1);
        months.push({
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          name: date.toLocaleString('fr-FR', { month: 'long' })
        });
      }
      return months;
    };

    const lastFourMonths = getLastFourMonths();

    const enrichedProjects = projects.map(project => {
      const totalInterventions = project.interventions.length;
      const zones = new Set(project.interventions.map(i => i.zone.name));

      // Calcul du nombre total de jours d'intervention
      const totalDays = project.interventions.reduce((sum, i) => {
        if (i.startDate && i.endDate) {
          const diff = Math.ceil(
            (new Date(i.endDate).getTime() - new Date(i.startDate).getTime()) / (1000 * 60 * 60 * 24)
          );
          return sum + Math.max(diff, 0);
        }
        return sum;
      }, 0);

      // Calcul de la progression corrigée
      const start = project.startDate ? new Date(project.startDate).getTime() : 0;
      const end = project.endDate ? new Date(project.endDate).getTime() : 0;
      const nowMs = now.getTime();

      let progress = 0;
      if (start && end) {
        if (nowMs < start) {
          progress = 0;
        } else if (nowMs > end) {
          progress = 100;
        } else {
          progress = Math.min(((nowMs - start) / (end - start)) * 100, 100);
        }
      }

      // Calcul des interventions par mois
      const interventionsByMonth = lastFourMonths.map(({ year, month, name }) => {
        const count = project.interventions.filter(intervention => {
          if (!intervention.startDate) return false;
          const intDate = new Date(intervention.startDate);
          return intDate.getFullYear() === year &&
            (intDate.getMonth() + 1) === month;
        }).length;

        return { month: name, year, count };
      });

      return {
        id: project.id,
        title: project.title,
        description: project.description,
        startDate: project.startDate,
        endDate: project.endDate,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        projectOwner: project.projectOwner,
        stats: {
          interventionsCount: totalInterventions,
          interventionsByLastMonths: interventionsByMonth,
          zonesCovered: zones.size,
          totalDaysOfIntervention: totalDays,
          isActive: project.startDate && project.endDate
            ? now >= new Date(project.startDate) && now <= new Date(project.endDate)
            : false,
          progress: Math.round(progress)
        }
      };
    });

    res.status(200).json(enrichedProjects);
  } catch (error: any) {
    console.error("Erreur récupération projets:", error);
    res.status(500).json({ message: `Erreur serveur : ${error.message}` });
  }
};

/**
 * GET /all-projects
 * Retourne tous les projets du système (toutes organisations confondues)
 * Format simplifié sans les statistiques complexes
 */
export const getAllProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const projects = await prisma.project.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        organization: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calcul simple de isActive
    const now = new Date();
    const simplifiedProjects = projects.map(project => ({
      ...project,
      isActive: project.startDate && project.endDate
        ? new Date(project.startDate) <= now && now <= new Date(project.endDate)
        : false
    }));

    res.status(200).json(simplifiedProjects);
  } catch (error: any) {
    console.error("Erreur récupération de tous les projets:", error);
    res.status(500).json({ message: `Erreur serveur : ${error.message}` });
  }
};

/**
 * POST /projects
 * Crée un projet pour l'organisation de l'utilisateur connecté
 */
export const createProject = async (req: Request, res: Response): Promise<void> => {
  const { title, description, startDate, endDate } = req.body;
  const organizationId = req.user?.organizationId;
  const projectOwnerId = req.user?.profileId;
  const userRole = req.user?.role;

  if (userRole !== 'admin') {
    res.status(403).json({ 
      message: "Action réservée aux administrateurs. Seuls les utilisateurs avec le rôle 'admin' peuvent créer des projets." 
    });
    return;
  }

  if (!title || !startDate || !endDate) {
    res.status(400).json({ message: "Le titre, la date de début et la date de fin sont obligatoires" });
    return;
  }

  if (!organizationId || !projectOwnerId) {
    res.status(403).json({ message: "Identifiants utilisateur manquants dans le token" });
    return;
  }

  if (new Date(startDate) > new Date(endDate)) {
    res.status(400).json({ message: "La date de fin doit être postérieure à la date de début" });
    return;
  }

  try {
    const newProject = await prisma.project.create({
      data: {
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        projectOwnerId,
        organizationId
      }
    });

    res.status(201).json(newProject);
  } catch (error: any) {
    console.error("Create project error:", error);
    res.status(500).json({ message: `Erreur lors de la création du projet : ${error.message}` });
  }
};

/**
 * PUT /projects/:id
 * Met à jour un projet si l'utilisateur est owner ou admin
 */
export const updateProject = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, startDate, endDate } = req.body;
  const user = req.user;

  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(id) },
      include: {
        interventions: {
          select: {
            startDate: true,
            endDate: true
          }
        }
      }
    });

    if (!project) {
      res.status(404).json({ message: "Projet introuvable" });
      return;
    }

    if (user?.role !== "admin" && user?.profileId !== project.projectOwnerId) {
      res.status(403).json({ message: "Accès refusé : seuls le gestionnaire du projet ou un administrateur peuvent modifier ce projet" });
      return;
    }

    const newStart = startDate ? new Date(startDate) : project.startDate;
    const newEnd = endDate ? new Date(endDate) : project.endDate;

    // Vérifie si une intervention sort de la nouvelle plage de dates
    const invalidIntervention = project.interventions.find(intervention => {
      const iStart = intervention.startDate ? new Date(intervention.startDate) : null;
      const iEnd = intervention.endDate ? new Date(intervention.endDate) : null;
      return (
        (iStart && newStart && iStart < newStart) ||
        (iEnd && newEnd && iEnd > newEnd)
      );
    });

    if (invalidIntervention) {
      res.status(400).json({
        message: "Impossible de modifier le projet : certaines interventions sortent de la nouvelle plage de dates."
      });
      return;
    }

    const updatedProject = await prisma.project.update({
      where: { id: Number(id) },
      data: {
        title,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined
      }
    });

    res.json({ message: `Projet "${title}" mis à jour • ${new Date().toLocaleDateString('fr-FR')}`, updatedProject });
  } catch (error: any) {
    console.error("Update project error:", error);
    res.status(500).json({ message: `Erreur lors de la mise à jour du projet : ${error.message}` });
  }
};

/**
 * DELETE /projects/:id
 * Supprime un projet si l'utilisateur est owner ou admin
 * Refuse la suppression si le projet contient déjà des interventions
 */
export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = req.user;

  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(id) },
      include: {
        interventions: true
      }
    });

    if (!project) {
      res.status(404).json({ message: "Projet introuvable" });
      return;
    }

    if (user?.role !== "admin" && user?.profileId !== project.projectOwnerId) {
      res.status(403).json({ message: "Accès refusé : seuls le gestionnaire du projet ou un administrateur peuvent supprimer ce projet" });
      return;
    }

    if (project.interventions.length > 0) {
      res.status(400).json({
        message: "Pour garantir la traçabilité des actions, merci de supprimer les activités avant de supprimer le projet"
      });
      return;
    }

    await prisma.project.delete({ where: { id: Number(id) } });

    res.json({ message: "Projet supprimé avec succès" });
  } catch (error: any) {
    console.error("Delete project error:", error);
    res.status(500).json({ message: `Erreur lors de la suppression du projet : ${error.message}` });
  }
};

/**
 * PATCH /projects/:id/change-owner
 * Change le gestionnaire (project owner) d'un projet
 * Seuls les administrateurs de l'organisation peuvent effectuer cette modification
 */
export const changeProjectOwner = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { newOwnerId } = req.body;
  const user = req.user;

  if (!newOwnerId) {
    res.status(400).json({ message: "L'ID du nouveau gestionnaire est requis" });
    return;
  }

  try {
    // 1. Vérifier que le projet existe et récupérer son organisation
    const project = await prisma.project.findUnique({
      where: { id: Number(id) },
      include: {
        organization: true
      }
    });

    if (!project) {
      res.status(400).json({
        message: "L'identifiant du nouveau gestionnaire est requis pour cette opération"
      });
      return;
    }

    // 2. Vérifier que l'utilisateur est un admin de l'organisation du projet
    const userProfile = await prisma.userProfile.findUnique({
      where: { id: user?.profileId },
      include: {
        userCredential: true
      }
    });

    if (!userProfile || userProfile.userCredential?.role !== 'admin' || userProfile.organizationId !== project.organizationId) {
      res.status(403).json({
        message: "Action réservée aux administrateurs de l'organisation propriétaire du projet"
      });
      return;
    }

    // 3. Vérifier que le nouveau gestionnaire appartient bien à la même organisation
    const newOwner = await prisma.userProfile.findUnique({
      where: { id: newOwnerId },
      include: {
        userCredential: true
      }
    });

    if (!newOwner || newOwner.organizationId !== project.organizationId) {
      res.status(400).json({
        message: "Le nouveau gestionnaire doit être membre actif de l'organisation du projet"
      });
      return;
    }

    // 4. Mettre à jour le projet avec le nouveau gestionnaire
    const updatedProject = await prisma.project.update({
      where: { id: Number(id) },
      data: {
        projectOwnerId: newOwnerId
      },
      include: {
        projectOwner: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
            userCredential: {
              select: {
                email: true
              }
            }
          }
        }
      }
    });

    res.status(200).json({
      message: `Nouveau gestionnaire assigné avec succès pour le projet "${updatedProject.title}"`,
      assignmentDetails: {
        project: {
          id: updatedProject.id,
          title: updatedProject.title
        },
        newOwner: {
          id: updatedProject.projectOwner.id,
          fullName: updatedProject.projectOwner.fullName,
          email: updatedProject.projectOwner.userCredential.email
        },
        date: new Date().toLocaleDateString('fr-FR')
      }
    });
  } catch (error: any) {
    console.error("Change project owner error:", error);
    res.status(500).json({
      message: `Erreur lors du changement de gestionnaire : ${error.message}`
    });
  }
};
