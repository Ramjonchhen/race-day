import { Registration } from "../db/entities/registration.entity";
import { AppDataSource } from "../loaders/database";

const registrationRepo = AppDataSource.getRepository(Registration);

export async function getRegistrationById(registrationId: string) {
  return await registrationRepo.findOne({
    where: { id: registrationId },
    relations: { race: true },
  });
}
