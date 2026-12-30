import express, { type Request, type Response } from "express";
import { verifyReqToken } from "../auth/auth.middleware";
import { validateRequest } from "../middlewares/validateRequest";
import { UpdateRaceBodyType, updateRaceReqBody } from "./race.schemas";
import {
  getRaceById,
  getRaceWithRegistrations,
  updateRaceDetails,
} from "./race.repository";
import { reqParamId } from "../common/schemas";
import { requireRaceOrganizer } from "./race.middleware";

export const racesRoutes = express.Router();

racesRoutes.get(
  "/:id",
  validateRequest({ paramsZodSchema: reqParamId }),
  async (req: Request, res: Response) => {
    const race = await getRaceById(req.params.id as string);
    if (!race) {
      return res
        .status(404)
        .json({ message: "Race with given ID was not found" });
    }
    res.status(200).json({ data: race });
  },
);
racesRoutes.get(
  "/:id/registrations",
  verifyReqToken,
  validateRequest({ paramsZodSchema: reqParamId }),
  requireRaceOrganizer(),
  async (req: Request, res: Response) => {
    const raceId = req.params.id as string;
    const raceRegistrations = await getRaceWithRegistrations(raceId);
    if (!raceRegistrations) {
      return res.status(404).json({
        message: "No Race with provided ID was found",
      });
    }
    return res.status(200).json({ data: raceRegistrations });
  },
);

racesRoutes.patch(
  "/:id",
  verifyReqToken,
  validateRequest({
    paramsZodSchema: reqParamId,
    bodyZodSchema: updateRaceReqBody,
  }),
  requireRaceOrganizer(),
  async (req: Request, res: Response) => {
    const raceId = req.params.id as string;

    const updatedRace = await updateRaceDetails(
      raceId,
      req.body as UpdateRaceBodyType,
    );

    if (!updatedRace) {
      return res.status(404).json({
        message: "No Race with provided ID was found",
      });
    }

    return res.status(200).send({ message: "Race Updated", data: updatedRace });
  },
);
