import { Request, Response, NextFunction } from 'express';

type Role = string; // Ou une union type comme 'superadmin' | 'admin' | 'user'

const verifyRoles = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
      if (!req?.user?.role || typeof req.user.role !== 'string') {
          res.sendStatus(401);
          return;
      }

      const rolesArray = [...allowedRoles];
      const result = rolesArray.includes(req.user.role);

      if (!result) {
          res.sendStatus(403); // Interdit
          return;
      }

      next();
  };
};

export default verifyRoles;
