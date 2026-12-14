import { User } from "../db/entities/user.entity";
import { AppDataSource } from "../loaders/database";

const userRepository = AppDataSource.getRepository(User);

export async function getUserByEmail(email: string) {
  return await userRepository.findOne({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
    },
  });
}

export async function getUserById(userId: string) {
  return await userRepository.findOne({ where: { id: userId } });
}
