import express, { type Request, type Response } from "express";
import { authRoutes } from "../auth/auth.routes";
import { racesRoutes } from "../race/race.routes";
import { registrationRoutes } from "../registration/registration.routes";

export const apiRouter = express.Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/races", racesRoutes);
apiRouter.use("/registrations", registrationRoutes);

apiRouter.get("/health", (_req: Request, res: Response) => {
  return res.json({ status: "healthy" });
});
