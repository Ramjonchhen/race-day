import { Entity, JoinColumn, ManyToOne } from "typeorm";
import { Race } from "./race.entity";
import { User } from "./user.entity";
import { BaseExtendingEntity } from "./base.entity";

@Entity("registrations")
export class Registration extends BaseExtendingEntity {
  @ManyToOne(() => Race, (races) => races.registrations)
  @JoinColumn({ name: "race_id" })
  race!: Race;

  @ManyToOne(() => User, (users) => users.registrations)
  @JoinColumn({ name: "user_id" })
  user!: User;
}
