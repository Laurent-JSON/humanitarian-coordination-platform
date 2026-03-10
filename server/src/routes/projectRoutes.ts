// src/routes/project.route.ts

import { Router } from "express";
import {
  createProject,
  getProjects,
  updateProject,
  deleteProject,
  changeProjectOwner,
} from "../controllers/projectController";
import verifyRoles from "../middlewares/verifyRoleMiddleware";

const router = Router();

// Tous les rôles autorisés à voir les projets
router.get("/", verifyRoles("superadmin", "manager", "admin"), getProjects);

// Création uniquement pour certains rôles
router.post("/", verifyRoles("manager","admin"), createProject);

// Modification : seulement owner (manager) ou admin
router.put("/:id", verifyRoles("manager", "admin"), updateProject);

// Suppression : seulement owner (manager) ou admin
router.delete("/:id", verifyRoles("manager", "admin"), deleteProject);

router.patch('/:id/change-owner', verifyRoles("admin"), changeProjectOwner);

export default router;
