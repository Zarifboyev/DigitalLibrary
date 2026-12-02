import { BorrowStatus } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { authenticate, authenticatedUser, authorize } from "../middleware/auth";

const router = Router();
const createSchema = z.object({
  bookId: z.string().min(1),
  dueDate: z.coerce.date(),
  userId: z.string().min(1).optional(),
});
const updateSchema = z.object({
  dueDate: z.coerce.date().optional(),
  status: z.nativeEnum(BorrowStatus).optional(),
}).refine((input) => Object.keys(input).length > 0, "At least one field is required");

router.use(authenticate);

router.get("/", asyncHandler(async (req, res) => {
  const user = authenticatedUser(req);
  const records = await prisma.borrowRecord.findMany({
    where: user.role === "ADMIN"
      ? (typeof req.query.userId === "string" ? { userId: req.query.userId } : {})
      : { userId: user.id },
    include: { book: true, user: { select: { id: true, name: true, email: true } } },
    orderBy: { borrowedAt: "desc" },
  });
  res.json(records);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const user = authenticatedUser(req);
  const record = await prisma.borrowRecord.findUnique({
    where: { id: req.params.id },
    include: { book: true, user: { select: { id: true, name: true, email: true } } },
  });
  if (!record) throw new AppError(404, "Borrow record not found");
  if (user.role !== "ADMIN" && record.userId !== user.id) {
    throw new AppError(403, "You cannot access this borrow record");
  }
  res.json(record);
}));

router.post("/", asyncHandler(async (req, res) => {
  const user = authenticatedUser(req);
  const input = createSchema.parse(req.body);
  const userId = user.role === "ADMIN" ? input.userId ?? user.id : user.id;
  const record = await prisma.$transaction(async (tx) => {
    const available = await tx.book.updateMany({
      where: { id: input.bookId, availableCopies: { gt: 0 } },
      data: { availableCopies: { decrement: 1 } },
    });
    if (available.count === 0) {
      const book = await tx.book.findUnique({ where: { id: input.bookId }, select: { id: true } });
      if (!book) throw new AppError(404, "Book not found");
      throw new AppError(409, "No copies are currently available");
    }
    return tx.borrowRecord.create({
      data: { userId, bookId: input.bookId, dueDate: input.dueDate },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  });
  res.status(201).json(record);
}));

router.put(
  "/:id",
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const input = updateSchema.parse(req.body);
    const record = await prisma.$transaction(async (tx) => {
      const current = await tx.borrowRecord.findUnique({ where: { id: req.params.id } });
      if (!current) throw new AppError(404, "Borrow record not found");

      const wasActive = current.status !== "RETURNED";
      const willBeActive = (input.status ?? current.status) !== "RETURNED";
      if (wasActive !== willBeActive) {
        if (willBeActive) {
          const available = await tx.book.updateMany({
            where: { id: current.bookId, availableCopies: { gt: 0 } },
            data: { availableCopies: { decrement: 1 } },
          });
          if (available.count === 0) throw new AppError(409, "No copies are currently available");
        } else {
          await tx.book.update({
            where: { id: current.bookId },
            data: { availableCopies: { increment: 1 } },
          });
        }
      }

      const status = input.status ?? current.status;
      return tx.borrowRecord.update({
        where: { id: current.id },
        data: {
          ...(input.dueDate ? { dueDate: input.dueDate } : {}),
          ...(input.status ? {
            status,
            returnedAt: status === "RETURNED" ? (current.returnedAt ?? new Date()) : null,
          } : {}),
        },
        include: { book: true, user: { select: { id: true, name: true, email: true } } },
      });
    });
    res.json(record);
  }),
);

router.post("/:id/return", asyncHandler(async (req, res) => {
  const user = authenticatedUser(req);
  const record = await prisma.$transaction(async (tx) => {
    const current = await tx.borrowRecord.findUnique({ where: { id: req.params.id } });
    if (!current) throw new AppError(404, "Borrow record not found");
    if (user.role !== "ADMIN" && current.userId !== user.id) {
      throw new AppError(403, "You cannot return this borrow record");
    }
    if (current.status === "RETURNED") throw new AppError(409, "This book has already been returned");
    await tx.book.update({
      where: { id: current.bookId },
      data: { availableCopies: { increment: 1 } },
    });
    return tx.borrowRecord.update({
      where: { id: current.id },
      data: { status: "RETURNED", returnedAt: new Date() },
      include: { book: true },
    });
  });
  res.json(record);
}));

router.delete(
  "/:id",
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    await prisma.$transaction(async (tx) => {
      const record = await tx.borrowRecord.findUnique({ where: { id: req.params.id } });
      if (!record) throw new AppError(404, "Borrow record not found");
      if (record.status !== "RETURNED") {
        await tx.book.update({
          where: { id: record.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }
      await tx.borrowRecord.delete({ where: { id: record.id } });
    });
    res.status(204).end();
  }),
);

export default router;
