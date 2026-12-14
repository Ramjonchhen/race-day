import { AppDataSource, loadDatabase } from "../../loaders/database";
import { hashPassword } from "../../auth/password";
import { Club } from "../entities/club.entity";
import { ClubRole, Membership } from "../entities/membership.entity";
import { Race } from "../entities/race.entity";
import { Registration } from "../entities/registration.entity";
import { User } from "../entities/user.entity";
import { validatedNodeEnv } from "../../config/nodeEnvConfig";

async function seedInitialData() {
  if (validatedNodeEnv !== "development") {
    console.log(
      "Exiting: Seeding Initial Data can only be executed on development environment",
    );
    process.exit(1);
  }

  await loadDatabase();

  // user seed data initialize
  const userPasswordHash = await hashPassword("testScriptPassword");
  const userA = new User();
  userA.name = "User A";
  userA.passwordHash = userPasswordHash;
  userA.email = "user-a@raceday.com";

  const userB = new User();
  userB.name = "User B";
  userB.passwordHash = userPasswordHash;
  userB.email = "user-b@raceday.com";

  const userC = new User();
  userC.name = "User C";
  userC.passwordHash = userPasswordHash;
  userC.email = "user-c@raceday.com";

  // clubs initial data
  const clubA = new Club();
  clubA.name = "Club A";

  const clubB = new Club();
  clubB.name = "Club B";

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();

  await queryRunner.startTransaction();
  try {
    // clearing all the previous data;
    await queryRunner.manager.deleteAll(Registration);
    await queryRunner.manager.deleteAll(Membership);
    await queryRunner.manager.deleteAll(Race);
    await queryRunner.manager.deleteAll(Club);
    await queryRunner.manager.deleteAll(User);

    const dbUserA = await queryRunner.manager.save(userA);
    const dbUserB = await queryRunner.manager.save(userB);
    const dbUserC = await queryRunner.manager.save(userC);

    const dbClubA = await queryRunner.manager.save(clubA);
    const dbClubB = await queryRunner.manager.save(clubB);

    // memberships
    const clubAOwnerMembership = new Membership();
    clubAOwnerMembership.user = dbUserA;
    clubAOwnerMembership.club = dbClubA;
    clubAOwnerMembership.role = ClubRole.OWNER;

    const clubBOwnerMembership = new Membership();
    clubBOwnerMembership.user = dbUserB;
    clubBOwnerMembership.club = dbClubB;
    clubBOwnerMembership.role = ClubRole.OWNER;

    const clubARunnerMembership = new Membership();
    clubARunnerMembership.user = dbUserC;
    clubARunnerMembership.club = dbClubA;
    clubARunnerMembership.role = ClubRole.RUNNER;

    await queryRunner.manager.save([
      clubAOwnerMembership,
      clubBOwnerMembership,
      clubARunnerMembership,
    ]);

    // races

    const raceDayDate = new Date("2027-06-01T06:00:00+05:45");

    const raceA = new Race();
    raceA.name = "Race A";
    raceA.startsAt = raceDayDate;
    raceA.club = dbClubA;
    raceA.capacity = 50;
    raceA.entryFee = "100";
    raceA.slotsTaken = 1;

    const raceB = new Race();
    raceB.name = "Race B";
    raceB.startsAt = raceDayDate;
    raceB.club = dbClubB;
    raceB.capacity = 50;
    raceB.entryFee = "100";

    const [dbRaceA] = await queryRunner.manager.save([raceA, raceB]);

    // race registrations
    const raceAUserARegistration = new Registration();
    raceAUserARegistration.race = dbRaceA;
    raceAUserARegistration.user = dbUserA;
    await queryRunner.manager.save(raceAUserARegistration);

    await queryRunner.commitTransaction();
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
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
