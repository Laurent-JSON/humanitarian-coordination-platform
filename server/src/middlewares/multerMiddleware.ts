import multer, { FileFilterCallback } from "multer";
import path from "path";
import { Request } from "express";
import crypto from "crypto";

// Limite de taille de fichier en octets (ex: 10MB)
const FILE_SIZE_LIMIT = 10 * 1024 * 1024;

// Générateur de token aléatoire sécurisé
const generateRandomToken = (length: number = 16): string => {
  return crypto.randomBytes(length).toString("hex"); 
  // Exemple: length=16 => token de 32 caractères hex
};

// Types MIME acceptés (ex: images uniquement)
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const fileTypes = /jpeg|jpg|png/;
  const mimeType = fileTypes.test(file.mimetype);
  const extname = fileTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  if (mimeType && extname) {
    cb(null, true);
  } else {
    cb(new Error("Only images are allowed (jpeg, jpg, png)!"));
  }
};

// Configuration de Multer pour le stockage des images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, `public/images/${file.fieldname}/`);
  },
  filename: (req, file, cb) => {
    // combinaison horodatage + aléatoire sécurisé
    const timestamp = Date.now();
    const randomPart = generateRandomToken(16); // 32 caractères hex
    const extname = path.extname(file.originalname);

    const finalName =
      file.fieldname.slice(0, 3) + // préfixe
      "_img_" +
      timestamp +
      "_" +
      randomPart +
      extname;

    cb(null, finalName);
  },
});

// Middleware Multer avec filtres
const upload = multer({
  storage,
  limits: { fileSize: FILE_SIZE_LIMIT },
  fileFilter,
});

export default upload;
