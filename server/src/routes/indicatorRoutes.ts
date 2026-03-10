import { Router } from "express";
import {
  addIndicator,
  updateIndicator,
  deleteIndicator,
  getIndicators
} from '../controllers/indicatorController';
import verifyRoles from "../middlewares/verifyRoleMiddleware";

const router = Router();

router.post('/interventions/:interventionId/indicators', verifyRoles("superadmin", "manager", "admin"), addIndicator);
router.put('/:indicatorId', verifyRoles("superadmin", "manager", "admin"), updateIndicator);
router.delete('/:indicatorId', verifyRoles("superadmin", "manager", "admin"), deleteIndicator);
router.get('/interventions/:interventionId', verifyRoles("superadmin", "manager", "admin"), getIndicators);

export default router;

