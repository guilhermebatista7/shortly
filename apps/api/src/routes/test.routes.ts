import { Router, Request, Response } from "express";

const testRouter = Router();

testRouter.get("/test", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

export { testRouter };