import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { testRouter } from "./routes/test.routes.js";
import cookieParser from "cookie-parser";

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

// Rotas
app.use("/api", testRouter);

app.listen(port, () => {
  console.log(`🚀 Shortly API rodando na porta ${port}`);
});