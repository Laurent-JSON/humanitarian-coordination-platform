import { Router } from "express";
import {
  devSetAllPasswordsToPass123,
  devHashOnlyUnhashedPasswords,
  devCheckPasswordStates,
  devGetAllUsersWithPasswords
} from "../controllers/devToolsController";

const router = Router();

// Route pour réinitialiser tous les mots de passe à "pass123"
router.post("/reset-passwords", devSetAllPasswordsToPass123);

// Route pour hasher uniquement les mots de passe non hashés
router.post("/hash-unhashed-passwords", devHashOnlyUnhashedPasswords);

// Route pour vérifier l'état des mots de passe
router.get("/password-states", devCheckPasswordStates);

router.get("/users", devGetAllUsersWithPasswords);

export default router;