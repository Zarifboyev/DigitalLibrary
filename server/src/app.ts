import cors from "cors";
import express from "express";
import { errorHandler } from "./lib/errors";
import authRoutes from "./routes/auth";
import bookRoutes from "./routes/books";
import borrowRecordRoutes from "./routes/borrowRecords";
import categoryRoutes from "./routes/categories";

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/borrow-records", borrowRecordRoutes);

app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);

export default app;
