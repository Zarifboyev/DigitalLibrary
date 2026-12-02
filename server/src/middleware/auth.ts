import { UserRole } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config";
import { prisma } from "../lib/prisma";
import { AppError } from "../lib/errors";

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authorization = req.header("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length)
      : undefined;
    if (!token) throw new AppError(401, "Authentication required");

    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === "string" || typeof (payload as JwtPayload).sub !== "string") {
      throw new AppError(401, "Invalid authentication token");
    }

    const user = await prisma.user.findUnique({
      where: { id: (payload as JwtPayload).sub },
      select: { id: true, role: true },
    });
    if (!user) throw new AppError(401, "Invalid authentication token");

    req.user = user;
    next();
  } catch (error) {
    next(error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError
      ? new AppError(401, "Invalid or expired authentication token")
      : error);
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, "Insufficient permissions"));
      return;
    }
    next();
  };
}

export function authenticatedUser(req: Request) {
  if (!req.user) throw new AppError(401, "Authentication required");
  return req.user;
}
