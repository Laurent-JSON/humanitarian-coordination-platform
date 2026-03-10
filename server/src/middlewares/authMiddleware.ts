import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import env from "../config/env";
import { Role } from "@prisma/client";

interface JwtPayload {
  UserInfo: {
    userId: number;
    username: string;
    role: Role;
    profileId?: number;
    organizationId?: number;
  };
}

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers["authorization"];

  if (!authHeader?.startsWith("Bearer ")) {
    res.sendStatus(401);
    return;
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, env.tokens.accessTokenSecret, (err, decoded: unknown) => {
    if (err) {
      res.sendStatus(403);
      return;
    }

    const payload = decoded as JwtPayload;

    // 👇 On centralise dans req.user
    req.user = {
      userId: payload.UserInfo.userId,
      username: payload.UserInfo.username,
      role: payload.UserInfo.role,
      profileId: payload.UserInfo.profileId,
      organizationId: payload.UserInfo.organizationId
    };

    next();
  });
};

