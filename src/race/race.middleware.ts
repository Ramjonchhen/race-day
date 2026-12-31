import { NextFunction, Request, Response } from "express";
import { getUserAccessOnRace } from "./race.repository";
import { ClubRole } from "../db/entities/membership.entity";

export function requireRaceRole(roles: ClubRole[]) {
  return async function (req: Request, res: Response, next: NextFunction) {
    if (!req.params.id) {
      return res.status(404).json({ message: "No RaceID on params" });
    }

    if (!req.user) {
      return res.status(401).json({ message: "Not Authenticated" });
    }
    const userAccessOnRace = await getUserAccessOnRace({
      raceId: req.params.id as string,
      userId: req.user.id,
    });

    if (!userAccessOnRace) {
      return res.status(404).json({ message: "Race Not Found" });
    }

    if (!roles.includes(userAccessOnRace.m_role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
}

export function requireRaceOrganizer() {
  return requireRaceRole([ClubRole.ORGANIZER, ClubRole.OWNER]);
}
