import { Column, Entity, OneToMany } from "typeorm";
import { BaseExtendingEntity } from "./base.entity";
import { Race } from "./race.entity";
import { Membership } from "./membership.entity";

@Entity("clubs")
export class Club extends BaseExtendingEntity {
  @Column()
  name!: string;

  @OneToMany(() => Race, (races) => races.club)
  races!: Race[];

  @OneToMany(() => Membership, (memberships) => memberships.club)
  memberships!: Membership[];
}
