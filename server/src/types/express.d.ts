import { Role } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        username: string;
        role: Role;
        profileId?: number;
        organizationId?: number;
      };
    }
  }
}

export {};



// import { Role } from '@prisma/client';

// declare global {
//   namespace Express {
//     interface Request {
//       userId?: number;
//       user?: string;
//       role?: Role;
//     }
//   }
// }

// export {}; // Important pour les déclarations globales
