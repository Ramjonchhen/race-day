import { ClubRole, Membership } from "../db/entities/membership.entity";
import { Race } from "../db/entities/race.entity";
import { AppDataSource } from "../loaders/database";
import { UpdateRaceBodyType } from "./race.schemas";

const raceRepository = AppDataSource.getRepository(Race);

export async function getRaceById(raceId: string) {
  return await raceRepository.findOne({ where: { id: raceId } });
}

export async function getUserAccessOnRace({
  raceId,
  userId,
}: {
  raceId: string;
  userId: string;
}) {
  return await raceRepository
    .createQueryBuilder("r")
    .innerJoin(Membership, "m", "r.club_id = m.club_id")
    .select("m.role")
    .where("r.id = :raceId", { raceId })
    .andWhere("m.user_id = :userId", { userId })
    .getRawOne<{ m_role: ClubRole }>();
}

export async function getRaceWithRegistrations(raceId: string) {
  return await raceRepository.findOne({
    where: {
      id: raceId,
    },
    relations: {
      registrations: {
        user: true,
      },
    },
  });
}
export async function updateRaceDetails(
  raceId: string,
  updateReqBody: UpdateRaceBodyType,
) {
  const existingRace = await getRaceById(raceId);

  if (!existingRace) return null;

  if (updateReqBody.capacity) {
    existingRace.capacity = updateReqBody.capacity;
  }

  if (updateReqBody.name) {
    existingRace.name = updateReqBody.name;
  }

  if (updateReqBody.startsAt) {
    existingRace.startsAt = new Date(updateReqBody.startsAt);
  }

  if (updateReqBody.entryFee !== undefined) {
    existingRace.entryFee = updateReqBody.entryFee.toString();
  }

  return await raceRepository.save(existingRace);
}
