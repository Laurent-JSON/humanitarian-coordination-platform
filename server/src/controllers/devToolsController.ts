import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

// Réinitialiser TOUS les mots de passe à "pass123" (en clair)
export const devSetAllPasswordsToPass123 = async (req: Request, res: Response) => {
  try {
    const allUsers = await prisma.userCredential.findMany();
    
    await prisma.userCredential.updateMany({
      data: {
        password: "pass123" // Écrit directement en clair
      }
    });

    res.json({
      message: `Tous les ${allUsers.length} mots de passe ont été définis à "pass123"`,
      warning: "EN DÉVELOPPEMENT UNIQUEMENT - À NE PAS UTILISER EN PRODUCTION"
    });

  } catch (error) {
    res.status(500).json({ error: "Échec de la réinitialisation" });
  }
};

// Hash UNIQUEMENT les mots de passe qui ne sont PAS déjà hashés
export const devHashOnlyUnhashedPasswords = async (req: Request, res: Response) => {
  try {
    // Trouver les utilisateurs avec mots de passe en clair
    const unhashedUsers = await prisma.userCredential.findMany({
      where: {
        NOT: [
          { password: { startsWith: "$2a$" } },
          { password: { startsWith: "$2b$" } },
          { password: { startsWith: "$2y$" } }
        ]
      }
    });

    // Hasher chaque mot de passe
    for (const user of unhashedUsers) {
      await prisma.userCredential.update({
        where: { id: user.id },
        data: { password: await bcrypt.hash(user.password, 10) }
      });
    }

    res.json({
      message: `${unhashedUsers.length} mots de passe ont été hashés`,
      unhashedCount: unhashedUsers.length,
      warning: "Ne pas exécuter plusieurs fois sinon les mots de passe seront re-hashés"
    });

  } catch (error) {
    res.status(500).json({ error: "Échec du hashage" });
  }
};

// Afficher l'état des mots de passe (sans les afficher)
export const devCheckPasswordStates = async (req: Request, res: Response) => {
  const users = await prisma.userCredential.findMany({
    select: {
      id: true,
      username: true,
      password: true
    }
  });

  res.json({
    totalUsers: users.length,
    hashedPasswords: users.filter(u => 
      u.password.startsWith("$2a$") || 
      u.password.startsWith("$2b$") || 
      u.password.startsWith("$2y$")
    ).length,
    plainTextPasswords: users.filter(u => 
      !u.password.startsWith("$2a$") && 
      !u.password.startsWith("$2b$") && 
      !u.password.startsWith("$2y$")
    ).length,
    warning: "Les mots de passe ne sont pas affichés pour des raisons de sécurité"
  });
};

// Lister tous les utilisateurs avec mots de passe en clair (DEV ONLY)
export const devGetAllUsersWithPasswords = async (req: Request, res: Response) => {
  try {
    const users = await prisma.userCredential.findMany({
      include: {
        profile: {
          include: {
            organization: true // Charge TOUS les champs de l'organisation
          }
        }
      },
    });

    const exposedUsers = users.map(user => ({
      ...user,
      password: user.password, // Mot de passe en clair
      profile: user.profile ? {
        ...user.profile,
        organization: user.profile.organization // Tous les champs de l'org
      } : null,
      warning: user.password.startsWith("$2a$") 
        ? "Mot de passe hashé (irréversible)" 
        : "Mot de passe en clair (non hashé)",
    }));

    res.json(exposedUsers);
  } catch (error) {
    res.status(500).json({ error: "Échec de la récupération" });
  }
};

// import { Request, Response } from "express";
// import { PrismaClient } from "@prisma/client";
// import bcrypt from "bcrypt";

// const prisma = new PrismaClient();

// // Hash immédiat tous les mots de passe non hashés
// export const devHashAllPasswords = async (req: Request, res: Response) => {
//   try {
//     // Trouver les utilisateurs avec mots de passe non-bcrypt (ne commençant pas par "$2a$")
//     const users = await prisma.userCredential.findMany({
//       where: {
//         password: {
//           not: {
//             startsWith: "$2a$",
//           },
//         },
//       },
//       include: {
//         profile: true, // Inclure le profil si nécessaire
//       },
//     });

//     // Hasher chaque mot de passe et mettre à jour
//     for (const user of users) {
//       const hashedPassword = await bcrypt.hash(user.password, 10);
      
//       await prisma.userCredential.update({
//         where: { id: user.id },
//         data: { password: hashedPassword },
//       });
//     }

//     res.json({
//       message: `${users.length} mots de passe hashés avec succès`,
//       usersUpdated: users.map(u => ({
//         id: u.id,
//         username: u.username,
//         previousPassword: u.password, // Mot de passe avant hash (en clair)
//       })),
//     });

//   } catch (error) {
//     res.status(500).json({ error: "Échec de la migration" });
//   }
// };

// // Lister tous les utilisateurs avec mots de passe en clair (DEV ONLY)
// export const devGetAllUsersWithPasswords = async (req: Request, res: Response) => {
//   try {
//     const users = await prisma.userCredential.findMany({
//       include: {
//         profile: {
//           include: {
//             organization: true // Charge TOUS les champs de l'organisation
//           }
//         }
//       },
//     });

//     const exposedUsers = users.map(user => ({
//       ...user,
//       password: user.password, // Mot de passe en clair
//       profile: user.profile ? {
//         ...user.profile,
//         organization: user.profile.organization // Tous les champs de l'org
//       } : null,
//       warning: user.password.startsWith("$2a$") 
//         ? "Mot de passe hashé (irréversible)" 
//         : "Mot de passe en clair (non hashé)",
//     }));

//     res.json(exposedUsers);
//   } catch (error) {
//     res.status(500).json({ error: "Échec de la récupération" });
//   }
// };