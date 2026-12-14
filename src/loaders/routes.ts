import express, { type Request, type Response } from "express";
import { authRoutes } from "../auth/auth.routes";

export const apiRouter = express.Router();

apiRouter.use("/auth", authRoutes);

apiRouter.get("/health", (_req: Request, res: Response) => {
  return res.json({ status: "healthy" });
});
