import { AppDataSource, loadDatabase } from "../../loaders/database";
import { validatedNodeEnv } from "../../config/nodeEnvConfig";
import { insertInitialDataSet } from "./db";
import { Club } from "../entities/club.entity";
import { Membership } from "../entities/membership.entity";
import { Race } from "../entities/race.entity";
import { Registration } from "../entities/registration.entity";
import { User } from "../entities/user.entity";

async function seedInitialData() {
  if (validatedNodeEnv !== "development") {
    console.log(
      "Exiting: Seeding Initial Data can only be executed on development environment",
    );
    process.exit(1);
  }

  await loadDatabase();

  // clearing all the previous data;
  await AppDataSource.getRepository(Registration).deleteAll();
  await AppDataSource.getRepository(Membership).deleteAll();
  await AppDataSource.getRepository(Race).deleteAll();
  await AppDataSource.getRepository(Club).deleteAll();
  await AppDataSource.getRepository(User).deleteAll();

  await insertInitialDataSet();
}

seedInitialData()
  .then(async () => {
    console.log("Seed Data Inserted ✅");
    await AppDataSource.destroy();
  })
  .catch((err) => {
    if (err instanceof Error) {
      console.error("Failed to seed initial data: ", err.stack);
    } else {
      console.error("Failed to seed initial data: ", err);
    }
    process.exit(1);
  });
