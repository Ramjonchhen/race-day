import { AppDataSource, loadDatabase } from "../loaders/database";
import { clearTableEntries } from "./dbUtils";

export default async function jestGlobalSetup() {
  await loadDatabase();
  await AppDataSource.runMigrations();
  // removing all the data entries from the tables before tests execute
  await clearTableEntries(AppDataSource);
  await AppDataSource.destroy();
}
