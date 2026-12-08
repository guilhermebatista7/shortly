import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";
import linksRouter from "./routes/links.routes.js";
import { LinksController } from "./modules/links/links.controller.js";
import analyticsRouter from "./routes/analytics.routes.js";
import { generallimiter } from "./middlewares/rate-limit.middleware.js";
import jobsRouter from "./routes/job.routes.js";

const linksController = new LinksController();

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cookieParser());
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.use('/api', generallimiter);

// Rotas
app.use("/api/auth", authRouter);
app.use("/api/links", linksRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/jobs", jobsRouter);

app.get("/:code", (req, res) => linksController.redirect(req, res));

app.listen(port, () => {
  console.log(`🚀 Shortly API rodando na porta ${port}`);
});