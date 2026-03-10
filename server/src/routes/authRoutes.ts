import { Router } from "express";
import { 
  handleRefreshToken, 
  handleSignin, 
  handleSignout, 
  registerUser, 
  verifyEmail,
  requestPasswordReset,
  resetPassword
} from "../controllers/authController";

const router = Router();

router.post("/register", registerUser);
router.post('/verify-email', verifyEmail);
router.post("/signin", handleSignin);
router.get("/signout", handleSignout);
router.get('/refresh', handleRefreshToken);
router.post('/request-password-reset', requestPasswordReset);
router.post('/reset-password', resetPassword);

export default router;
