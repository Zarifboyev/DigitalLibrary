import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config";
import { asyncHandler, AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { authenticate, authenticatedUser } from "../middleware/auth";

const router = Router();
const publicUser = { id: true, name: true, email: true, role: true, createdAt: true } as const;
const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});
const loginSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(1),
});

function createToken(id: string, role: string): string {
  return jwt.sign({ role }, env.JWT_SECRET, { subject: id, expiresIn: "7d" });
}

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash },
      select: publicUser,
    });
    res.status(201).json({ user, token: createToken(user.id, user.role) });
  }),
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password");
    }
    const { passwordHash: _passwordHash, ...safeUser } = user;
    res.json({ user: safeUser, token: createToken(user.id, user.role) });
  }),
);

router.get(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = authenticatedUser(req);
    const user = await prisma.user.findUnique({ where: { id }, select: publicUser });
    if (!user) throw new AppError(404, "User not found");
    res.json({ user });
  }),
);

export default router;
