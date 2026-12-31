import { type DataSource } from "typeorm";
import { User } from "../db/entities/user.entity";
import { Registration } from "../db/entities/registration.entity";
import { Membership } from "../db/entities/membership.entity";
import { Race } from "../db/entities/race.entity";
import { Club } from "../db/entities/club.entity";
import { validatedNodeEnv } from "../config/nodeEnvConfig";
import { dbConfig } from "../config/dbConfig";

export async function clearTableEntries(appDataSource: DataSource) {
  if (validatedNodeEnv !== "test" || dbConfig.NAME !== "raceday_test") {
    console.log(
      "Exiting: clearTableEntries can only be executed in the test environment",
    );
    process.exit(1);
  }
  await appDataSource.getRepository(Membership).deleteAll();
  await appDataSource.getRepository(Registration).deleteAll();
  await appDataSource.getRepository(Race).deleteAll();
  await appDataSource.getRepository(Club).deleteAll();
  await appDataSource.getRepository(User).deleteAll();
}
