import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { OrgStatus, OrganizationType } from "@prisma/client";

const prisma = new PrismaClient();

// Créer une nouvelle organisation (accessible uniquement par les superadmins)
export const createOrganization = async (req: Request, res: Response): Promise<void> => {
  const { name, description, address, type } = req.body; // Retrait de codeAcces

  if (!name || !type) {
    res.status(400).json({ message: "Les champs 'name' et 'type' sont obligatoires." });
    return;
  }

  try {
    // Génération initiale du code
    let newCode = `ORG-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    let isUnique = false;
    let attempts = 0;

    // Vérification d'unicité
    while (attempts < 5 && !isUnique) {
      const existing = await prisma.organization.findFirst({
        where: { codeAcces: newCode }
      });
      if (!existing) {
        isUnique = true;
      } else {
        newCode = `ORG-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error("Impossible de générer un code unique");
    }

    const newOrganization = await prisma.organization.create({
      data: {
        name,
        description,
        address,
        type,
        codeAcces: newCode, // Code généré côté serveur
        status: "active"
      }
    });

    res.status(201).json(newOrganization);
  } catch (error: any) {
    console.error("Erreur création organisation:", error);
    res.status(500).json({ 
      message: error.message.startsWith("Impossible") 
        ? error.message 
        : `Erreur serveur: ${error.message}`
    });
  }
};

// Lister toutes les organisations (pour superadmin)
export const getAllOrganizations = async (req: Request, res: Response): Promise<void> => {
  try {
    const organizations = await prisma.organization.findMany({
      include: {
        _count: {
          select: {
            projects: true,
            userProfiles: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.status(200).json(organizations);
  } catch (error: any) {
    console.error("Erreur récupération organisations:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Obtenir les détails d'une organisation
export const getOrganizationDetails = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    const organization = await prisma.organization.findUnique({
      where: { id: Number(id) },
      include: {

        projects: {
          select: {
            id: true,
            title: true,
            startDate: true,
            endDate: true
          }
        }
      }
    });

    if (!organization) {
      res.status(404).json({ message: "Organisation introuvable." });
      return;
    }

    res.status(200).json(organization);
  } catch (error: any) {
    console.error("Erreur détails organisation:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Mettre à jour une organisation
export const updateOrganization = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, description, address, type, status } = req.body;

  try {
    // Vérifier que l'organisation existe
    const existingOrg = await prisma.organization.findUnique({
      where: { id: Number(id) }
    });

    if (!existingOrg) {
      res.status(404).json({ message: "Organisation introuvable." });
      return;
    }

    // Mettre à jour
    const updatedOrganization = await prisma.organization.update({
      where: { id: Number(id) },
      data: {
        name: name ?? existingOrg.name,
        description: description ?? existingOrg.description,
        address: address ?? existingOrg.address,
        type: type ?? existingOrg.type,
        status: status ?? existingOrg.status
      }
    });

    res.status(200).json(updatedOrganization);
  } catch (error: any) {
    console.error("Erreur mise à jour organisation:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Toggle organization status (active/inactive)
export const toggleOrganizationStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    // Vérifier que l'organisation existe
    const existingOrg = await prisma.organization.findUnique({
      where: { id: Number(id) }
    });

    if (!existingOrg) {
      res.status(404).json({ message: "Organisation introuvable." });
      return;
    }

    // Déterminer le nouveau statut
    const newStatus = existingOrg.status === 'active' ? 'suspended' : 'active';
    const actionMessage = newStatus === 'active' 
      ? "Organisation activée avec succès." 
      : "Organisation désactivée avec succès.";

    // Mettre à jour le statut
    const updatedOrganization = await prisma.organization.update({
      where: { id: Number(id) },
      data: { status: newStatus }
    });

    res.status(200).json({
      message: actionMessage,
      organization: updatedOrganization
    });
  } catch (error: any) {
    console.error("Erreur changement statut organisation:", error);
    res.status(500).json({ 
      message: error.message.startsWith("Invalid `prisma.organization.update()`") 
        ? "Erreur: Impossible de modifier le statut" 
        : `Erreur serveur: ${error.message}`
    });
  }
};

// Générer un nouveau code d'accès
export const generateAccessCode = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params; // Devient optionnel
  const userOrgId = req.user?.organizationId;
  const userRole = req.user?.role;

  // Déterminer l'ID de l'organisation cible
  const targetOrgId = id ? Number(id) : userOrgId;

  // Vérification des permissions
  if (id && userRole !== 'superadmin') {
    res.status(403).json({ message: "Seul un superadmin peut spécifier une organisation" });
    return;
  }

  if (!targetOrgId) {
    res.status(400).json({ message: "Organisation introuvable" });
    return;
  }

  try {
    const existingOrg = await prisma.organization.findUnique({
      where: { id: targetOrgId }
    });

    if (!existingOrg) {
      res.status(404).json({ message: "Organisation introuvable." });
      return;
    }

    let attempts = 0;
    let newCode: string;
    let isUnique = false;

    while (attempts < 5 && !isUnique) {
      newCode = `ORG-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      const existingWithCode = await prisma.organization.findFirst({
        where: { codeAcces: newCode }
      });

      if (!existingWithCode) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      res.status(500).json({ message: "Échec de génération d'un code unique." });
      return;
    }

    const updatedOrganization = await prisma.organization.update({
      where: { id: targetOrgId },
      data: { codeAcces: newCode! }
    });

    res.status(200).json({
      message: "Code d'accès régénéré avec succès.",
      codeAcces: updatedOrganization.codeAcces
    });
  } catch (error: any) {
    console.error("Erreur génération code accès:", error);
    res.status(500).json({ message: `Erreur serveur: ${error.message}` });
  }
};

// Supprimer une organisation
export const deleteOrganization = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    // Vérifier que l'organisation existe
    const existingOrg = await prisma.organization.findUnique({
      where: { id: Number(id) },
      include: {
        _count: {
          select: {
            userProfiles: true,
            projects: true
          }
        }
      }
    });

    if (!existingOrg) {
      res.status(404).json({ message: "Organisation introuvable." });
      return;
    }

    // Vérifier qu'il n'y a pas d'utilisateurs ou de projets associés
    if (existingOrg._count.userProfiles > 0 || existingOrg._count.projects > 0) {
      res.status(400).json({ 
        message: "Impossible de supprimer cette organisation car elle contient des utilisateurs ou des projets associés."
      });
      return;
    }

    // Supprimer l'organisation
    await prisma.organization.delete({
      where: { id: Number(id) }
    });

    res.status(200).json({ 
      message: "Organisation supprimée avec succès.",
      deletedOrganization: {
        id: existingOrg.id,
        name: existingOrg.name
      }
    });
  } catch (error: any) {
    console.error("Erreur suppression organisation:", error);
    
    if (error.code === 'P2025') {
      res.status(404).json({ message: "Organisation introuvable." });
    } else {
      res.status(500).json({ 
        message: `Erreur serveur: ${error.message}` 
      });
    }
  }
};