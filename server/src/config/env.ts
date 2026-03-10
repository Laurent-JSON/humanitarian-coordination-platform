import dotenv from 'dotenv';
dotenv.config();

// Interface pour la configuration des tokens JWT
interface TokenConfig {
  accessTokenSecret: string;
  refreshTokenSecret: string;
  jwtSecret: string;
}

// Interface pour la configuration des rôles
interface RolesConfig {
  user: number;
  manager: number;
  admin: number;
  superadmin: number;
}

// Interface pour la configuration de Nodemailer
interface NodemailerConfig {
  smtpHost?: string;
  smtpPort?: string;
  smtpUser?: string;
  smtpPass?: string;
}

// Interface principale pour la configuration de l'environnement
interface EnvConfig {
  port: number | string;
  baseURL?: string;
  tokens: TokenConfig;
  roles: RolesConfig;
  nodemailer: NodemailerConfig;
}

const env: EnvConfig = {
  port: process.env.PORT || 3000,
  baseURL: process.env.APP_URL,
  tokens: {
    accessTokenSecret: process.env.ACCESS_TOKEN_SECRET || 'default_access_secret',
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || 'default_refresh_secret',
    jwtSecret: process.env.JWT_SECRET || 'default_jwt_secret',
  },
  roles: {
    user: parseInt(process.env.ROLE_USER || '1', 10),
    manager: parseInt(process.env.ROLE_MANAGER || '2', 10),
    admin: parseInt(process.env.ROLE_ADMIN || '3', 10),
    superadmin: parseInt(process.env.ROLE_SUPERADMIN || '4', 10),
  },
  nodemailer: {
    smtpHost: process.env.SMTP_HOST,
    smtpPort: process.env.SMTP_PORT,
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
  }
};

export default env;