import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Ajouter un nouvel indicateur à une intervention
export const addIndicator = async (req: Request, res: Response): Promise<void> => {
  const { interventionId } = req.params;
  const { name, value, unit } = req.body;
  const userId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const role = req.user?.role;

  // Validation des données
  if (!name || value === undefined || value === null) {
    res.status(400).json({ 
      message: "Les champs 'name' et 'value' sont obligatoires." 
    });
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
      res.status(404).json({ message: "Intervention introuvable." });
      return;
    }

    // 2. Vérifier les permissions
    const isOwner = intervention.project.projectOwnerId === userId;
    const isAdmin = role === "admin" || role === "superadmin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ 
        message: "Seuls les administrateurs ou le gestionnaire du projet peuvent ajouter des indicateurs." 
      });
      return;
    }

    // 3. Vérifier que l'intervention appartient à l'organisation
    if (intervention.project.organizationId !== organizationId) {
      res.status(403).json({ 
        message: "Cette intervention n'appartient pas à votre organisation." 
      });
      return;
    }

    // 4. Créer le nouvel indicateur
    const newIndicator = await prisma.indicator.create({
      data: {
        name,
        value: Number(value),
        unit: unit || null,
        interventionId: Number(interventionId)
      }
    });

    res.status(201).json(newIndicator);
  } catch (error: any) {
    console.error("Erreur lors de l'ajout de l'indicateur:", error);
    res.status(500).json({ 
      message: `Erreur lors de l'ajout de l'indicateur: ${error.message}` 
    });
  }
};

// Mettre à jour un indicateur existant
export const updateIndicator = async (req: Request, res: Response): Promise<void> => {
  const { indicatorId } = req.params;
  const { name, value, unit } = req.body;
  const userId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const role = req.user?.role;

  // Validation des données
  if (!name || value === undefined || value === null) {
    res.status(400).json({ 
      message: "Les champs 'name' et 'value' sont obligatoires." 
    });
    return;
  }

  try {
    // 1. Récupérer l'indicateur avec les relations nécessaires pour la vérification
    const indicator = await prisma.indicator.findUnique({
      where: { id: Number(indicatorId) },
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

    if (!indicator) {
      res.status(404).json({ message: "Indicateur introuvable." });
      return;
    }

    // 2. Vérifier les permissions
    const isOwner = indicator.intervention.project.projectOwnerId === userId;
    const isAdmin = role === "admin" || role === "superadmin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ 
        message: "Seuls les administrateurs ou le gestionnaire du projet peuvent modifier les indicateurs." 
      });
      return;
    }

    // 3. Vérifier que l'indicateur appartient à l'organisation
    if (indicator.intervention.project.organizationId !== organizationId) {
      res.status(403).json({ 
        message: "Cet indicateur n'appartient pas à votre organisation." 
      });
      return;
    }

    // 4. Mettre à jour l'indicateur
    const updatedIndicator = await prisma.indicator.update({
      where: { id: Number(indicatorId) },
      data: {
        name,
        value: Number(value),
        unit: unit || null
      }
    });

    res.status(200).json(updatedIndicator);
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour de l'indicateur:", error);
    res.status(500).json({ 
      message: `Erreur lors de la mise à jour de l'indicateur: ${error.message}` 
    });
  }
};

// Supprimer un indicateur
export const deleteIndicator = async (req: Request, res: Response): Promise<void> => {
  const { indicatorId } = req.params;
  const userId = req.user?.profileId;
  const organizationId = req.user?.organizationId;
  const role = req.user?.role;

  try {
    // 1. Récupérer l'indicateur avec les relations nécessaires pour la vérification
    const indicator = await prisma.indicator.findUnique({
      where: { id: Number(indicatorId) },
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

    if (!indicator) {
      res.status(404).json({ message: "Indicateur introuvable." });
      return;
    }

    // 2. Vérifier les permissions
    const isOwner = indicator.intervention.project.projectOwnerId === userId;
    const isAdmin = role === "admin" || role === "superadmin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ 
        message: "Seuls les administrateurs ou le gestionnaire du projet peuvent supprimer des indicateurs." 
      });
      return;
    }

    // 3. Vérifier que l'indicateur appartient à l'organisation
    if (indicator.intervention.project.organizationId !== organizationId) {
      res.status(403).json({ 
        message: "Cet indicateur n'appartient pas à votre organisation." 
      });
      return;
    }

    // 4. Supprimer l'indicateur
    await prisma.indicator.delete({
      where: { id: Number(indicatorId) }
    });

    res.status(204).send(); // 204 No Content pour les suppressions réussies
  } catch (error: any) {
    console.error("Erreur lors de la suppression de l'indicateur:", error);
    res.status(500).json({ 
      message: `Erreur lors de la suppression de l'indicateur: ${error.message}` 
    });
  }
};

// Récupérer tous les indicateurs d'une intervention
export const getIndicators = async (req: Request, res: Response): Promise<void> => {
  const { interventionId } = req.params;
  const organizationId = req.user?.organizationId;

  if (!organizationId) {
    res.status(403).json({ message: "Organisation non trouvée dans le token." });
    return;
  }

  try {
    // Vérifier que l'intervention appartient à l'organisation
    const intervention = await prisma.intervention.findUnique({
      where: { id: Number(interventionId) },
      select: {
        id: true,
        project: {
          select: {
            organizationId: true
          }
        }
      }
    });

    if (!intervention) {
      res.status(404).json({ message: "Intervention introuvable." });
      return;
    }

    if (intervention.project.organizationId !== organizationId) {
      res.status(403).json({ message: "Accès non autorisé à cette intervention." });
      return;
    }

    // Récupérer les indicateurs
    const indicators = await prisma.indicator.findMany({
      where: { interventionId: Number(interventionId) },
      orderBy: { id: 'asc' }
    });

    res.status(200).json(indicators);
  } catch (error: any) {
    console.error("Erreur lors de la récupération des indicateurs:", error);
    res.status(500).json({ 
      message: `Erreur lors de la récupération des indicateurs: ${error.message}` 
    });
  }
};