import { Router } from "express";
import {
  createIntervention,
  getInterventions,
  updateInterventionStatus,
  updateIntervention,
  deleteIntervention,
} from "../controllers/interventionController";
import verifyRoles from "../middlewares/verifyRoleMiddleware";

const router = Router();

router.get("/", verifyRoles("superadmin", "manager", "admin"), getInterventions);
router.post("/", verifyRoles("superadmin", "manager", "admin"), createIntervention);
router.patch("/:interventionId/status", verifyRoles("superadmin", "manager", "admin"), updateInterventionStatus);
router.patch("/:interventionId", verifyRoles("superadmin", "manager", "admin"), updateIntervention);
router.delete("/:interventionId", verifyRoles("superadmin", "manager", "admin"), deleteIntervention);

export default router;
