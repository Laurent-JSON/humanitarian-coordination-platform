import { Router } from "express";
import { 
  getEligibleManagers, 
  getAllOrganizationMembers,
  deleteUser,
  updateUserRole,
  toggleUserLockStatus,
  getCurrentUser,
  changePassword,
  updateUserProfile
} from "../controllers/userController";
import verifyRoles from "../middlewares/verifyRoleMiddleware";

const router = Router();

router.get("/managers", verifyRoles("superadmin", "manager", "admin"), getEligibleManagers);
router.get("/organization-members", verifyRoles("superadmin", "manager", "admin"), getAllOrganizationMembers);
router.delete("/:id", verifyRoles("admin", "superadmin"), deleteUser);
router.patch("/:id/role", verifyRoles("admin", "superadmin"), updateUserRole);
router.patch("/:id/toggle-lock", verifyRoles("admin", "superadmin"), toggleUserLockStatus);
router.get("/me", getCurrentUser);
router.patch("/change-password", changePassword);
router.patch("/update-profile", updateUserProfile);

export default router;