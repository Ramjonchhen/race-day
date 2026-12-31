import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { Club } from "./club.entity";
import { User } from "./user.entity";
import { BaseExtendingEntity } from "./base.entity";

export enum ClubRole {
  OWNER = "OWNER",
  ORGANIZER = "ORGANIZER",
  RUNNER = "RUNNER",
}

@Entity("memberships")
export class Membership extends BaseExtendingEntity {
  @Column({
    type: "enum",
    enum: ClubRole,
    default: ClubRole.RUNNER,
  })
  role!: ClubRole;

  @ManyToOne(() => Club, (clubs) => clubs.memberships)
  @JoinColumn({ name: "club_id" })
  club!: Club;

  @ManyToOne(() => User, (users) => users.memberships)
  @JoinColumn({ name: "user_id" })
  user!: User;
}
