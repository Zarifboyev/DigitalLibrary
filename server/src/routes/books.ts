import { Router } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const bookSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().min(1).max(200),
  isbn: z.string().trim().min(1).max(32),
  description: z.string().trim().max(5000).nullable().optional(),
  coverUrl: z.string().url().nullable().optional(),
  fileUrl: z.string().url().nullable().optional(),
  availableCopies: z.number().int().min(0),
  categoryId: z.string().min(1),
});

router.get("/", asyncHandler(async (_req, res) => {
  res.json(await prisma.book.findMany({ include: { category: true } }));
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const book = await prisma.book.findUnique({
    where: { id: req.params.id },
    include: { category: true },
  });
  if (!book) throw new AppError(404, "Book not found");
  res.json(book);
}));

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const book = await prisma.book.create({
      data: bookSchema.parse(req.body),
      include: { category: true },
    });
    res.status(201).json(book);
  }),
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const book = await prisma.book.update({
      where: { id: req.params.id },
      data: bookSchema.parse(req.body),
      include: { category: true },
    });
    res.json(book);
  }),
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    await prisma.book.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;
