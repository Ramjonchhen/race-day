import { MigrationInterface, QueryRunner } from "typeorm";

export class Memberships1796123684156 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `create type club_role as ENUM ('OWNER','ORGANIZER','RUNNER')`,
    );
    await queryRunner.query(`
            create table memberships(
                id uuid primary key default uuidv7 (),
                club_id uuid not null references clubs(id),
                user_id uuid not null references users(id),
                role club_role not null default 'RUNNER',
                created_at timestamptz not null default now(),
                updated_at timestamptz not null default now(),
                unique(club_id,user_id)
            )
            `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("drop table memberships");
    await queryRunner.query("drop type if exists club_role");
  }
}
