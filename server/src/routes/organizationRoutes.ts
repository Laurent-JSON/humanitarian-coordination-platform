import { Router } from "express";
import {
  createOrganization,
  getAllOrganizations,
  getOrganizationDetails,
  updateOrganization,
  generateAccessCode,
  toggleOrganizationStatus,
  deleteOrganization
} from "../controllers/organizationController";
import verifyRoles from "../middlewares/verifyRoleMiddleware";

const router = Router();

// Toutes ces routes sont protégées et réservées aux superadmins
router.post("/", verifyRoles("superadmin"), createOrganization);
router.get("/", verifyRoles("superadmin"), getAllOrganizations);
router.get("/:id", verifyRoles("superadmin"), getOrganizationDetails);
router.put("/:id", verifyRoles("superadmin"), updateOrganization);
router.patch("/:id/toggle-organisation-status", verifyRoles("superadmin"), toggleOrganizationStatus);
router.patch("/:id/generate-code", verifyRoles("superadmin", "superadmin", "superadmin", "admin"), generateAccessCode);
router.patch("/generate-code", verifyRoles("superadmin", "admin"), generateAccessCode);
router.delete("/:id", verifyRoles("superadmin"), deleteOrganization);

export default router;
