import { Router } from "express";
import { importZonesFromExcel, uploadExcel, updateZone, deleteZone, updateZoneImage } from "../controllers/zoneController";

import verifyRoles from "../middlewares/verifyRoleMiddleware";
import { getAllZones, createZone } from "../controllers/zoneController";
import upload from "../middlewares/multerMiddleware";

const router = Router();

router.get("/", getAllZones);
router.post("/", verifyRoles("superadmin"), createZone);
router.post("/import", verifyRoles("superadmin"), uploadExcel, importZonesFromExcel);
router.put("/:id", verifyRoles("superadmin"), updateZone);
router.delete("/:id", verifyRoles("superadmin"), deleteZone);
router.put(
  "/:id/image",
  upload.single("zone_img"), // le champ du formulaire doit s’appeler "zone_img"
  updateZoneImage
);

export default router;
