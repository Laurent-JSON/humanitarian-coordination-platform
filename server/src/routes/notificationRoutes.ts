import { Router } from "express";
import {
  getInterventionNotifications,
  markInterventionNotificationAsRead,
  markAllInterventionNotificationsAsRead,
  deleteInterventionNotification,
  deleteAllInterventionNotifications
} from "../controllers/notificationController";
import verifyRoles from "../middlewares/verifyRoleMiddleware";

const router = Router();

// Récupérer les notifications d'une intervention
router.get(
  "/intervention/:interventionId",
  verifyRoles("superadmin", "manager", "admin"),
  getInterventionNotifications
);

// Marquer une notification comme lue
router.patch(
  "/:notificationId/read",
  verifyRoles("superadmin", "manager", "admin"),
  markInterventionNotificationAsRead
);

// Marquer toutes les notifications d'une intervention comme lues
router.patch(
  "/intervention/:interventionId/read-all",
  verifyRoles("superadmin", "manager", "admin"),
  markAllInterventionNotificationsAsRead
);

// Supprimer une notification
router.delete(
  "/:notificationId",
  verifyRoles("superadmin", "manager", "admin"),
  deleteInterventionNotification
);

// Supprimer toutes les notifications d'une intervention
router.delete(
  "/intervention/:interventionId",
  verifyRoles("superadmin", "admin"),
  deleteAllInterventionNotifications
);

export default router;