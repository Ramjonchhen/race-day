import express, { type Request, type Response } from "express";
import { verifyReqToken } from "../auth/auth.middleware";
import { validateRequest } from "../middlewares/validateRequest";
import { reqParamId } from "../common/schemas";
import { getRegistrationById } from "./registration.repository";

export const registrationRoutes = express.Router();

registrationRoutes.get(
  "/:id",
  verifyReqToken,
  validateRequest({ paramsZodSchema: reqParamId }),
  async (req: Request, res: Response) => {
    const registration = await getRegistrationById({
      registrationId: req.params.id as string,
      userId: req.user?.id ?? "",
    });
    if (!registration) {
      return res
        .status(404)
        .json({ message: "No Registration with provided ID was found" });
    }
    res.status(200).json({ data: registration });
  },
);
