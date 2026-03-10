import env from "./env";

export const ROLES_LIST = {
  user: env.roles.user || 1000,
  manager: env.roles.manager || 2000,
  admin: env.roles.admin || 3000,
  superadmin: env.roles.superadmin || 4000,
} as const;