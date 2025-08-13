import express from "express";
import assignmentsRouter from "./controllers/assignmentController.js";
import { errorMiddleware, notFound } from "./middleware/errorMiddleware.js";

const app = express();
app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/v1", assignmentsRouter);

app.use(notFound);
app.use(errorMiddleware);

export default app;
