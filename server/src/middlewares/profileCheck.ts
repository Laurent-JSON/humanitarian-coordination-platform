// src/middlewares/profileCheck.ts
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface ProfileCheckResponse {
  error?: string;
  code?: string;
  nextAction?: string;
}

export const checkProfileComplete = async (
  req: Request,
  res: Response<ProfileCheckResponse>,
  next: NextFunction
): Promise<void | Response<ProfileCheckResponse>> => {
  if (!req.user?.userId) {
    return res.status(401).json({ error: 'Non authentifié' });
  }

  try {
    const userProfile = await prisma.userProfile.findUnique({
      where: { userCredentialId: req.user?.userId },
      select: { fullName: true }
    });

    if (!userProfile?.fullName) {
      return res.status(403).json({ 
        error: 'Profil incomplet',
        code: 'PROFILE_INCOMPLETE',
        nextAction: 'complete_profile'
      });
    }

    return next();
  } catch (error) {
    return res.status(500).json({ error: 'Erreur de vérification du profil' });
  }
};



// // src/middlewares/profileCheck.ts
// import { Request, Response, NextFunction } from 'express';
// import { PrismaClient } from "@prisma/client";

// const prisma = new PrismaClient();

// interface ProfileCheckResponse {
//   error?: string;
//   code?: string;
//   nextAction?: string;
// }

// export const checkProfileComplete = async (
//   req: Request,
//   res: Response<ProfileCheckResponse>,
//   next: NextFunction
// ): Promise<void | Response<ProfileCheckResponse>> => {
//   if (!req.userId) {
//     return res.status(401).json({ error: 'Non authentifié' });
//   }

//   try {
//     const userProfile = await prisma.userProfile.findUnique({
//       where: { userCredentialId: req.userId },
//       select: { fullName: true }
//     });

//     if (!userProfile?.fullName) {
//       return res.status(403).json({ 
//         error: 'Profil incomplet',
//         code: 'PROFILE_INCOMPLETE',
//         nextAction: 'complete_profile'
//       });
//     }

//     return next();
//   } catch (error) {
//     return res.status(500).json({ error: 'Erreur de vérification du profil' });
//   }
// };