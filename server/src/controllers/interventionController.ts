import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { sendCreatorDuplicationAlertEmail, sendOchaDuplicationReportEmail, sendOrgDuplicationAlertEmail } from "../utils/email";

const prisma = new PrismaClient();
 
export const getInterventions = async (req: Request, res: Response): Promise<void> => {
  const { projectId, priority, all } = req.query; // Ajout du paramètre all
  const organizationId = req.user?.organizationId;
  const userRole = req.user?.role; // On suppose que le rôle est disponible dans req.user

  // Vérification organisation seulement si pas en mode 'all'
  if (!all && !organizationId) {
    res.status(403).json({ message: "Organisation non trouvée dans le token." });
    return;
  }

  try {
    // Vérification du projet si projectId fourni (identique)
    if (projectId) {
      const project = await prisma.project.findUnique({
        where: { id: Number(projectId) },
        select: { organizationId: true }
      });

      if (!project) {
        res.status(404).json({ message: "Projet introuvable." });
        return;
      }

      // Même vérification d'accès au projet même en mode 'all'
      if (project.organizationId !== organizationId) {
        res.status(403).json({ message: "Accès non autorisé à ce projet." });
        return;
      }
    }

    // Validation des priorités valides 
    const validPriorities = ["emergency", "critical", "high", "medium", "low"];

    // Construction du filtre
    const filters: any = {
      ...(projectId ? { projectId: Number(projectId) } : {}),
      ...(all !== 'true' ? { project: { organizationId } } : {})
    };

    if (priority) {
      if (typeof priority !== "string" || !validPriorities.includes(priority)) {
        res.status(400).json({ message: "Priorité invalide." });
        return;
      }
      filters.priorityLevel = priority;
    }

    // Recherche des interventions
    const interventions = await prisma.intervention.findMany({
      where: filters,
      include: {
        project: true,
        zone: true,
        indicators: true,
        attachments: true,
        notifications: true
      },
    });

    res.status(200).json(interventions);
  } catch (error: any) {
    console.error("Get interventions error:", error);
    res.status(500).json({ message: `Erreur lors de la récupération des interventions: ${error.message}` });
  }
};

// ==========================
// createIntervention
// ==========================
export const createIntervention = async (
  req: Request,
  res: Response
): Promise<void> => {
  const {
    title,
    description,
    status = 'planned',
    priorityLevel = 'medium',
    needs,
    tags,
    startDate,
    endDate,
    projectId,
    zoneId
  } = req.body;

  const userOrgId = req.user?.organizationId;
  const userId = req.user?.profileId;

  if (!title || !projectId || !zoneId || !startDate || !endDate) {
    res.status(400).json({ 
      message: "Les champs 'titre', 'projet', 'zone', 'date de début' et 'date de fin' sont obligatoires." 
    });
    return;
  }

  const interventionStart = new Date(startDate);
  const interventionEnd = new Date(endDate);

  if (isNaN(interventionStart.getTime()) || isNaN(interventionEnd.getTime())) {
    res.status(400).json({ message: "Les dates fournies sont invalides." });
    return;
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
      select: {
        id: true,
        organizationId: true,
        startDate: true,
        endDate: true,
        organization: {
          select: { id: true, name: true }
        }
      },
    });

    if (!project) {
      res.status(404).json({ message: "Projet introuvable." });
      return;
    }

    if (project.organizationId !== userOrgId) {
      res.status(403).json({ message: "Ce projet n'appartient pas à votre organisation." });
      return;
    }

    if (interventionStart > interventionEnd) {
      res.status(400).json({ message: "La date de fin doit être postérieure à la date de début." });
      return;
    }

    if (project.startDate && interventionStart < new Date(project.startDate)) {
      res.status(400).json({ message: "L'intervention ne peut pas commencer avant le début du projet." });
      return;
    }

    if (project.endDate && interventionEnd > new Date(project.endDate)) {
      res.status(400).json({ message: "L'intervention ne peut pas se terminer après la fin du projet." });
      return;
    }

    const overlappingInterventions = await prisma.intervention.findMany({
      where: {
        zoneId: Number(zoneId),
        project: { organizationId: { not: userOrgId } },
        startDate: { lte: interventionEnd },
        endDate: { gte: interventionStart }
      },
      include: {
        project: { select: { organization: { select: { id: true, name: true } } } },
        zone: { select: { name: true } }
      }
    });

    const newIntervention = await prisma.intervention.create({
      data: {
        title,
        description,
        status,
        priorityLevel,
        needs,
        tags,
        startDate: interventionStart,
        endDate: interventionEnd,
        projectId: Number(projectId),
        zoneId: Number(zoneId),
      },
    });

    if (overlappingInterventions.length > 0) {
      const formatDate = (date: Date) => format(date, 'dd/MM/yyyy', { locale: fr });
      const period = `${formatDate(interventionStart)}-${formatDate(interventionEnd)}`;
      const zoneName = overlappingInterventions[0]?.zone?.name || 'non spécifiée';

      // === Notifications internes DB ===
      await prisma.notification.create({
        data: {
          type: 'DUPLICATION_WARNING',
          title: 'Coordination requise',
          message: [
            `Votre intervention "${title}" est planifiée du ${period}`,
            `Dans la zone: ${zoneName}`,
            `${overlappingInterventions.length} autre(s) organisation(s) interviennent déjà sur cette période:`,
            ...overlappingInterventions.map(oi => `- ${oi.project.organization.name} (${oi.title})`),
            `Veuillez coordonner vos actions pour une aide optimale.`
          ].join('\n'),
          userId: userId,
          interventionId: newIntervention.id,
          zoneId: Number(zoneId)
        }
      });

      await prisma.notification.createMany({
        data: overlappingInterventions.map(intervention => ({
          type: 'DUPLICATION_WARNING',
          title: 'Nouvelle intervention dans votre zone',
          message: [
            `L'organisation ${project.organization.name} prévoit:`,
            `• Intervention: "${title}"`,
            `• Période: ${period}`,
            `• Zone: ${zoneName}`,
            '',
            `Votre activité "${intervention.title}" est concernée.`,
            'Pour éviter les doublons et optimiser les ressources:',
            `1. Contactez ${project.organization.name}`,
            `2. Harmonisez vos plannings`,
            `3. Partagez vos besoins spécifiques`
          ].join('\n'),
          organizationId: intervention.project.organization.id,
          interventionId: intervention.id,
          zoneId: Number(zoneId)
        }))
      });

      try {
        // Superadmins (OCHA)
        const superAdmins = await prisma.userCredential.findMany({
          where: { role: 'superadmin' },
          select: { email: true }
        });

        // Admins de l'org créatrice
        const creatorAdmins = await prisma.userCredential.findMany({
          where: {
            profile: { organizationId: userOrgId },
            role: 'admin',
          },
          select: { email: true }
        });

        // Admins des autres orgs
        const overlappingOrgIds = overlappingInterventions.map(oi => oi.project.organization.id);
        const overlappingOrgAdmins = await prisma.userCredential.findMany({
          where: {
            profile: { organizationId: { in: overlappingOrgIds } },
            role: 'admin',
          },
          select: { email: true }
        });

        // === Envoi aux superadmins (OCHA) ===
        if (superAdmins.length > 0) {
          await sendOchaDuplicationReportEmail(
            title,
            zoneName,
            period,
            project.organization.name,
            overlappingInterventions.map(oi => ({
              orgName: oi.project.organization.name,
              interventionTitle: oi.title
            })),
            superAdmins.map(a => a.email!)
          );
        }

        // === Envoi aux admins de l’org créatrice ===
        if (creatorAdmins.length > 0) {
          await sendCreatorDuplicationAlertEmail(
            title,
            zoneName,
            period,
            overlappingInterventions.map(oi => ({
              orgName: oi.project.organization.name,
              interventionTitle: oi.title
            })),
            creatorAdmins.map(a => a.email!)
          );
        }

        // === Envoi aux admins des autres organisations du terrain ===
        if (overlappingOrgAdmins.length > 0) {
          await sendOrgDuplicationAlertEmail(
            title,
            zoneName,
            period,
            project.organization.name,
            overlappingInterventions.map(oi => ({
              orgName: oi.project.organization.name,
              interventionTitle: oi.title
            })),
            overlappingOrgAdmins.map(a => a.email!)
          );
        }

      } catch (emailError) {
        console.error('Erreur envoi email alerte doublon:', emailError);
      }
    }

    res.status(201).json({
      intervention: newIntervention,
      warnings: overlappingInterventions.length > 0 ? {
        message: `Création réussie. ${overlappingInterventions.length} chevauchement(s) détecté(s).`,
        overlappingOrgs: overlappingInterventions.map(oi => oi.project.organization.name),
        alertSent: true
      } : null
    });

  } catch (error: any) {
    console.error("Erreur création intervention:", error);
    res.status(500).json({ 
      message: "Erreur lors de la création",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


export const updateInterventionStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { interventionId } = req.params;
  const { status } = req.body;
  const userId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const role = req.user?.role;
  if (!status) {
    res.status(400).json({ message: "Status is required" });
    return;
  }

  if (!userId || !organizationId) {
    res.status(403).json({ message: "Utilisateur non authentifié ou organisation introuvable" });
    return;
  }

  try {
    // Récupérer l’intervention + son projet
    const intervention = await prisma.intervention.findUnique({
      where: { id: Number(interventionId) },
      include: {
        project: {
          select: {
            id: true,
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

    const project = intervention.project;

    // Vérifier si le projet appartient à la même organisation
    if (project.organizationId !== organizationId) {
      res.status(403).json({ message: "Intervention non autorisée pour cette organisation" });
      return;
    }

    // Vérifier que l'utilisateur est le gestionnaire OU un admin
    const isOwner = project.projectOwnerId === userId;
    const isAdmin = role === "admin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ message: "Seuls les admin. ou le project manager peuvent modifier le statut" });
      return;
    }

    // Mise à jour du statut
    const updatedIntervention = await prisma.intervention.update({
      where: { id: Number(interventionId) },
      data: { status }
    });

    res.status(200).json(updatedIntervention);
  } catch (error: any) {
    console.error("Update intervention error:", error);
    res.status(500).json({ message: `Erreur mise à jour intervention: ${error.message}` });
  }
};

export const updateIntervention = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { interventionId } = req.params;
  const {
    title,
    description,
    status,
    priorityLevel,
    needs,
    tags,
    startDate,
    endDate
  } = req.body;

  const userId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const role = req.user?.role;

  if (!userId || !organizationId) {
    res.status(403).json({ message: "Accès non autorisé" });
    return;
  }

  try {
    // 1. Récupérer l'intervention existante avec les dates du projet
    const existingIntervention = await prisma.intervention.findUnique({
      where: { id: Number(interventionId) },
      include: {
        project: {
          select: {
            organizationId: true,
            projectOwnerId: true,
            startDate: true,
            endDate: true,
            organization: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        zone: {
          select: {
            name: true,
            id: true
          }
        }
      }
    });

    if (!existingIntervention) {
      res.status(404).json({ message: "Intervention introuvable" });
      return;
    }

    // 2. Vérifier les permissions
    const isOwner = existingIntervention.project.projectOwnerId === userId;
    const isAdmin = role === "admin" || role === "superadmin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ 
        message: "Droits insuffisants pour modifier cette intervention" 
      });
      return;
    }

    // 3. Vérifier que l'intervention appartient à l'organisation
    if (existingIntervention.project.organizationId !== organizationId) {
      res.status(403).json({ message: "Cette intervention n'appartient pas à votre organisation" });
      return;
    }

    // 4. Préparer les dates (correction de la syntaxe ici)
    const newStartDate = startDate ? new Date(startDate) : existingIntervention.startDate;
    const newEndDate = endDate ? new Date(endDate) : existingIntervention.endDate;

    // 5. Validation des dates
    if (newStartDate && newEndDate) {
      // Vérifier l'ordre des dates
      if (newStartDate > newEndDate) {
        res.status(400).json({ message: "La date de fin doit être postérieure à la date de début" });
        return;
      }

      // Vérifier que les dates sont dans l'intervalle du projet
      const projectStart = existingIntervention.project.startDate;
      const projectEnd = existingIntervention.project.endDate;

      if (projectStart && newStartDate < projectStart) {
        res.status(400).json({ 
          message: `La date de début ne peut pas être avant le ${projectStart.toLocaleDateString()}` 
        });
        return;
      }

      if (projectEnd && newEndDate > projectEnd) {
        res.status(400).json({ 
          message: `La date de fin ne peut pas être après le ${projectEnd.toLocaleDateString()}` 
        });
        return;
      }
    }

    // 6. Vérifier si les dates ont changé pour détecter les chevauchements
    let overlappingInterventions: any[] = [];
    const datesChanged = (
      (startDate && new Date(startDate).getTime() !== existingIntervention.startDate?.getTime()) ||
      (endDate && new Date(endDate).getTime() !== existingIntervention.endDate?.getTime())
    );

    if (datesChanged && existingIntervention.zone?.id && newStartDate && newEndDate) {
      overlappingInterventions = await prisma.intervention.findMany({
        where: {
          zoneId: existingIntervention.zone.id,
          project: {
            organizationId: { not: organizationId }
          },
          startDate: { lte: newEndDate },
          endDate: { gte: newStartDate },
          NOT: { id: Number(interventionId) } // Exclure l'intervention actuelle
        },
        include: {
          project: {
            select: {
              organization: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          },
          zone: {
            select: {
              name: true
            }
          }
        }
      });
    }

    // 7. Mise à jour de l'intervention
    const updatedIntervention = await prisma.intervention.update({
      where: { id: Number(interventionId) },
      data: {
        title: title ?? existingIntervention.title,
        description: description ?? existingIntervention.description,
        status: status ?? existingIntervention.status,
        priorityLevel: priorityLevel ?? existingIntervention.priorityLevel,
        needs: needs ?? existingIntervention.needs,
        tags: tags ?? existingIntervention.tags,
        startDate: newStartDate ?? existingIntervention.startDate,
        endDate: newEndDate ?? existingIntervention.endDate
      },
      include: {
        project: true,
        zone: true
      }
    });

    // 8. Créer des notifications si chevauchement détecté
    if (datesChanged && overlappingInterventions.length > 0 && existingIntervention.zone?.id && newStartDate && newEndDate) {
      const formatDate = (date: Date) => format(date, 'dd/MM/yyyy', { locale: fr });
      const period = `${formatDate(newStartDate)}-${formatDate(newEndDate)}`;

      // Notification pour le créateur
      await prisma.notification.create({
        data: {
          type: 'DUPLICATION_WARNING',
          title: 'Coordination requise après modification',
          message: [
            `Votre intervention "${updatedIntervention.title}" a été modifiée pour la période ${period}`,
            `Dans la zone: ${existingIntervention.zone.name}`,
            `${overlappingInterventions.length} autre(s) organisation(s) interviennent déjà sur cette période:`,
            ...overlappingInterventions.map(oi => 
              `- ${oi.project.organization.name} (${oi.title})`
            ),
            `Veuillez coordonner vos actions pour une aide optimale.`
          ].join('\n'),
          userId: userId,
          interventionId: updatedIntervention.id,
          zoneId: existingIntervention.zone.id
        }
      });

      // Notifications pour les autres organisations
      await prisma.notification.createMany({
        data: overlappingInterventions.map(intervention => ({
          type: 'DUPLICATION_WARNING',
          title: 'Modification d\'intervention dans votre zone',
          message: [
            `L'organisation ${existingIntervention.project.organization.name} a modifié:`,
            `• Intervention: "${updatedIntervention.title}"`,
            `• Nouvelle période: ${period}`,
            `• Zone: ${intervention.zone?.name || 'non spécifiée'}`,
            '',
            `Votre activité "${intervention.title}" est concernée.`,
            'Pour éviter les doublons et optimiser les ressources:',
            `1. Contactez ${existingIntervention.project.organization.name}`,
            `2. Harmonisez vos plannings`,
            `3. Partagez vos besoins spécifiques`
          ].join('\n'),
          organizationId: intervention.project.organization.id,
          interventionId: intervention.id,
          zoneId: existingIntervention.zone.id
        })
      )});
    }

    // 9. Réponse
    res.status(200).json({
      intervention: updatedIntervention,
      warnings: overlappingInterventions.length > 0 ? {
        message: `Mise à jour réussie. ${overlappingInterventions.length} chevauchement(s) détecté(s).`,
        overlappingOrgs: overlappingInterventions.map(oi => oi.project.organization.name)
      } : null
    });

  } catch (error: any) {
    console.error("Erreur lors de la mise à jour:", error);
    res.status(500).json({ 
      message: `Erreur lors de la mise à jour: ${error.message}` 
    });
  }
};

export const deleteIntervention = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { interventionId } = req.params;
  const userId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const role = req.user?.role;

  if (!userId || !organizationId) {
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
    const isOwner = intervention.project.projectOwnerId === userId;
    const isAdmin = role === "admin" || role === "superadmin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ 
        message: "Droits insuffisants pour supprimer cette intervention" 
      });
      return;
    }

    // 3. Vérifier que l'intervention appartient à l'organisation
    if (intervention.project.organizationId !== organizationId) {
      res.status(403).json({ message: "Cette intervention n'appartient pas à votre organisation" });
      return;
    }

    // 4. Suppression en transaction pour garantir l'intégrité des données
    await prisma.$transaction([
      // Supprimer les indicateurs liés
      prisma.indicator.deleteMany({
        where: { interventionId: Number(interventionId) }
      }),
      
      // Supprimer les pièces jointes liées
      prisma.attachment.deleteMany({
        where: { interventionId: Number(interventionId) }
      }),
      
      // Supprimer les notifications liées (si elles existent)
      prisma.notification.deleteMany({
        where: { interventionId: Number(interventionId) }
      }),
      
      // Enfin, supprimer l'intervention elle-même
      prisma.intervention.delete({
        where: { id: Number(interventionId) }
      })
    ]);

    // 5. Réponse de succès
    res.status(204).send(); // 204 No Content pour les suppressions réussies
  } catch (error: any) {
    console.error("Erreur lors de la suppression:", error);
    res.status(500).json({ 
      message: `Erreur lors de la suppression: ${error.message}` 
    });
  }
};
