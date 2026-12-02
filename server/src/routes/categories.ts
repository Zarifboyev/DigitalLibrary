import { Router } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000).nullable().optional(),
});

router.get("/", asyncHandler(async (_req, res) => {
  res.json(await prisma.category.findMany({ include: { _count: { select: { books: true } } } }));
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const category = await prisma.category.findUnique({
    where: { id: req.params.id },
    include: { books: true },
  });
  if (!category) throw new AppError(404, "Category not found");
  res.json(category);
}));

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.create({ data: categorySchema.parse(req.body) });
    res.status(201).json(category);
  }),
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: categorySchema.parse(req.body),
    });
    res.json(category);
  }),
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    await prisma.category.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;
