import multer from "multer";
import * as XLSX from "xlsx";
import { Request, Response } from "express";
import { PrismaClient, ZoneType, PriorityLevel, SecurityLevel, AccessibilityStatus } from "@prisma/client";
import path from "path";
import fs from "fs";


const prisma = new PrismaClient();



// Liste d'images par défaut (à ne jamais supprimer)
const DEFAULT_IMAGES = [
  "/images/zone_img/default.jpg"
];

// Configure multer pour stockage en mémoire
const upload = multer({ storage: multer.memoryStorage() });

export const uploadExcel = upload.single("file"); // Middleware à insérer dans la route


export const getAllZones = async (req: Request, res: Response): Promise<void> => {
  const { type } = req.query;

  try {
    const zones = await prisma.zone.findMany({
      where: type ? { type: type as any } : undefined,
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        type: true,
        priorityLevel: true,
        securityLevel: true,
        accessibility: true,
        mainNeeds: true,
        affectedPopulation:true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
        interventions: {
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            title: true,
            description: true,
            status: true,
            priorityLevel: true,
            needs: true,
            tags: true,
            startDate: true,
            endDate: true,
            createdAt: true,
            updatedAt: true,
            indicators: {
              select: {
                id: true,
                name: true,
                value: true,
                unit: true,
              },
            },
            attachments: {
              select: {
                id: true,
                fileURL: true,
                fileName: true,
                createdAt: true,
              },
            },
            project: {
              select: {
                id: true,
                title: true,
                organization: {
                  select: {
                    id: true,
                    name: true,
                    type: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    res.status(200).json(zones);
  } catch (error) {
    console.error("Erreur lors de la récupération des zones :", error);
    res.status(500).json({ message: "Erreur serveur lors de la récupération des zones." });
  }
};

/**
 * POST /zones
 * Seuls les superadmins peuvent ajouter une nouvelle zone
 */
export const createZone = async (req: Request, res: Response): Promise<void> => {
  const {
    name,
    type,
    priorityLevel,
    imageUrl,
    securityLevel,
    accessibility,
    mainNeeds,
    affectedPopulation
  } = req.body;

  const user = req.user;

  // Vérification des autorisations
  if (!user || user.role !== "superadmin") {
    res.status(403).json({ message: "Accès refusé : seuls les superadmins peuvent créer une zone." });
    return;
  }

  // Validation des champs obligatoires
  if (!name || !type) {
    res.status(400).json({ message: "Le nom et le type de la zone sont obligatoires." });
    return;
  }

  try {
    // Vérification des doublons (même nom + même type)
    const existingZone = await prisma.zone.findFirst({
      where: {
        name,
        type
      }
    });

    if (existingZone) {
      res.status(409).json({ 
        message: `Une zone avec le nom "${name}" et type "${type}" existe déjà.`,
        existingZoneId: existingZone.id
      });
      return;
    }

    // Création de la zone
    const newZone = await prisma.zone.create({
      data: {
        name,
        type,
        priorityLevel: priorityLevel ?? "medium",
        imageUrl: imageUrl ?? "/images/zone_img/default.jpg",
        securityLevel: securityLevel ?? "unknown",
        accessibility: accessibility ?? "unknown", 
        mainNeeds: mainNeeds ?? [],
        affectedPopulation: affectedPopulation ?? null
      }
    });

    res.status(201).json({
      message: `Zone "${newZone.name}" créée avec succès.`,
      zone: newZone
    });

  } catch (error: any) {
    console.error("Erreur lors de la création de la zone :", error);
    res.status(500).json({ 
      message: "Erreur lors de la création de la zone",
      error: error.message 
    });
  }
};

export const importZonesFromExcel = async (req: Request, res: Response): Promise<void> => {
  const user = req.user;

  if (!user || user.role !== "superadmin") {
    res.status(403).json({ message: "Accès refusé : seuls les superadmins peuvent importer des zones." });
    return;
  }

  if (!req.file) {
    res.status(400).json({ message: "Aucun fichier fourni" });
    return;
  }

  try {
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet);

    // Configurations de validation
    const validZoneTypes = Object.values(ZoneType);
    const validPriorities = Object.values(PriorityLevel);
    const validSecurityLevels = Object.values(SecurityLevel);
    const validAccessibilityStatus = Object.values(AccessibilityStatus);

    const createdZones = [];
    const skippedRows = [];
    const errors = [];

    // Étape 1: Vérifier les doublons dans le fichier Excel
    const fileDuplicates = findDuplicatesInFile(rows);
    if (fileDuplicates.length > 0) {
      res.status(400).json({
        message: "Doublons détectés dans le fichier Excel",
        duplicates: fileDuplicates
      });
      return 
    }

    // Étape 2: Vérifier les doublons avec la base de données
    const existingZones = await prisma.zone.findMany({
      select: { name: true, type: true }
    });

    for (const [index, row] of rows.entries()) {
      try {
        const { 
          name, 
          type, 
          priorityLevel, 
          imageUrl,
          securityLevel,
          accessibility,
          mainNeeds,
          affectedPopulation
        } = row;

        // Validation minimale
        if (!name || !type || !validZoneTypes.includes(type)) {
          skippedRows.push({ row: index + 1, reason: "Nom ou type manquant/invalide" });
          continue;
        }

        // Vérification doublon avec la base de données
        const isDuplicate = existingZones.some(
          zone => zone.name === name && zone.type === type
        );

        if (isDuplicate) {
          skippedRows.push({ 
            row: index + 1, 
            reason: `Une zone avec le nom "${name}" et type "${type}" existe déjà` 
          });
          continue;
        }

        // Traitement des besoins principaux
        const processedNeeds = typeof mainNeeds === 'string' 
          ? mainNeeds.split(',').map(item => item.trim())
          : Array.isArray(mainNeeds)
            ? mainNeeds
            : [];

        const zone = await prisma.zone.create({
          data: {
            name,
            type,
            priorityLevel: validPriorities.includes(priorityLevel) ? priorityLevel : "medium",
            securityLevel: validSecurityLevels.includes(securityLevel) ? securityLevel : "unknown",
            accessibility: validAccessibilityStatus.includes(accessibility) ? accessibility : "unknown",
            mainNeeds: processedNeeds,
            affectedPopulation: Number.isInteger(affectedPopulation) ? affectedPopulation : null,
            imageUrl: imageUrl || "/images/zone_img/default.jpg"
          }
        });

        createdZones.push(zone);
        existingZones.push({ name, type }); // Ajouter aux existants pour vérifier les doublons dans le même fichier
      } catch (rowError) {
        errors.push({
          row: index + 1,
          error: rowError instanceof Error ? rowError.message : "Erreur inconnue"
        });
      }
    }

    res.status(201).json({
      message: `Import terminé : ${createdZones.length} zones créées`,
      createdCount: createdZones.length,
      skippedCount: skippedRows.length,
      errorCount: errors.length,
      createdZones,
      skippedRows,
      errors
    });
  } catch (error: any) {
    console.error("Erreur lors de l'import des zones :", error);
    res.status(500).json({ 
      message: `Erreur serveur : ${error.message}`,
    });
  }
};

// Fonction helper pour détecter les doublons dans le fichier Excel
function findDuplicatesInFile(rows: any[]): {name: string, type: string, rows: number[]}[] {
  const zoneMap = new Map<string, number[]>();
  
  rows.forEach((row, index) => {
    if (row.name && row.type) {
      const key = `${row.name.toLowerCase()}_${row.type.toLowerCase()}`;
      const existing = zoneMap.get(key) || [];
      zoneMap.set(key, [...existing, index + 1]);
    }
  });

  return Array.from(zoneMap.entries())
    .filter(([_, rows]) => rows.length > 1)
    .map(([key, rows]) => {
      const [name, type] = key.split('_');
      return { name, type, rows };
    });
}

/**
 * PUT /zones/:id
 * Seuls les superadmins peuvent modifier une zone
 */
export const updateZone = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = req.user;
  const {
    name,
    type,
    priorityLevel,
    securityLevel,
    accessibility,
    mainNeeds,
    affectedPopulation,
    imageUrl
  } = req.body;

  // Vérification des autorisations
  if (!user || user.role !== "superadmin") {
    res.status(403).json({ message: "Accès refusé : seuls les superadmins peuvent modifier une zone." });
    return;
  }

  try {
    // Vérifier que la zone existe
    const existingZone = await prisma.zone.findUnique({ where: { id: Number(id) } });
    if (!existingZone) {
      res.status(404).json({ message: "Zone introuvable." });
      return;
    }

    // Mise à jour de la zone
    const updatedZone = await prisma.zone.update({
      where: { id: Number(id) },
      data: {
        name: name ?? existingZone.name,
        type: type ?? existingZone.type,
        priorityLevel: priorityLevel ?? existingZone.priorityLevel,
        securityLevel: securityLevel ?? existingZone.securityLevel,
        accessibility: accessibility ?? existingZone.accessibility,
        mainNeeds: mainNeeds ?? existingZone.mainNeeds,
        affectedPopulation: affectedPopulation ?? existingZone.affectedPopulation,
        imageUrl: imageUrl ?? existingZone.imageUrl
      }
    });

    res.status(200).json({
      message: `Zone "${updatedZone.name}" mise à jour avec succès.`,
      zone: updatedZone
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la zone :", error);
    res.status(500).json({ message: "Erreur serveur lors de la mise à jour de la zone." });
  }
};

/**
 * DELETE /zones/:id
 * Seuls les superadmins peuvent supprimer une zone
 */
export const deleteZone = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = req.user;

  // Vérification des autorisations
  if (!user || user.role !== "superadmin") {
    res.status(403).json({ message: "Accès refusé : seuls les superadmins peuvent supprimer une zone." });
    return;
  }

  try {
    // Vérifier que la zone existe
    const existingZone = await prisma.zone.findUnique({ 
      where: { id: Number(id) },
      include: { interventions: true }
    });

    if (!existingZone) {
      res.status(404).json({ message: "Zone introuvable." });
      return;
    }

    // Empêcher la suppression si la zone a des interventions associées
    if (existingZone.interventions.length > 0) {
      const interventionsCount = existingZone.interventions.length;
      res.status(400).json({ 
        message: `Impossible de supprimer. Cette zone a ${interventionsCount} assistance${interventionsCount > 1 ? 's' : ''} associée${interventionsCount > 1 ? 's' : ''}.`,
        interventionsCount: interventionsCount
      });
      return;
    }

    // Suppression de la zone
    await prisma.zone.delete({ where: { id: Number(id) } });

    res.status(200).json({ 
      message: `Zone "${existingZone.name}" supprimée avec succès.`,
      deletedZoneId: id
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de la zone :", error);
    res.status(500).json({ message: "Erreur serveur lors de la suppression de la zone." });
  }
};


export const updateZoneImage = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = req.user;

  // Vérification autorisations
  if (!user || user.role !== "superadmin") {
    res.status(403).json({ message: "Accès refusé : seuls les superadmins peuvent modifier une image de zone." });
    return;
  }

  if (!req.file) {
    res.status(400).json({ message: "Aucune image fournie." });
    return;
  }

  try {
    const existingZone = await prisma.zone.findUnique({ where: { id: Number(id) } });
    if (!existingZone) {
      res.status(404).json({ message: "Zone introuvable." });
      return;
    }

    // Sauvegarder le chemin relatif de la nouvelle image
    const newImagePath = `/images/${req.file.fieldname}/${req.file.filename}`;

    // Vérifier si l'ancienne image existe et n’est pas par défaut
    if (existingZone.imageUrl && !DEFAULT_IMAGES.includes(existingZone.imageUrl)) {
      const oldImagePath = path.join(process.cwd(), "public", existingZone.imageUrl);
      fs.unlink(oldImagePath, (err) => {
        if (err) {
          console.error("Erreur lors de la suppression de l'ancienne image :", err);
        }
      });
    }

    // Mettre à jour la zone avec la nouvelle image
    const updatedZone = await prisma.zone.update({
      where: { id: Number(id) },
      data: { imageUrl: newImagePath }
    });

    res.status(200).json({
      message: `Image de la zone "${updatedZone.name}" mise à jour avec succès.`,
      zone: updatedZone
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'image :", error);
    res.status(500).json({ message: "Erreur serveur lors de la mise à jour de l'image de la zone." });
  }
};