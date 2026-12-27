import { AppDataSource, loadDatabase } from "./loaders/database";

export default async function jestGlobalSetup() {
  await loadDatabase();
  await AppDataSource.runMigrations();
  await AppDataSource.destroy();
}
