import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from "typeorm";
import { Club } from "./club.entity";
import { Registration } from "./registration.entity";
import { BaseExtendingEntity } from "./base.entity";

@Entity("races")
export class Race extends BaseExtendingEntity {
  @Column()
  name!: string;

  @Column({ type: "decimal", name: "entry_fee" })
  entryFee!: string;

  @Column({ type: "timestamptz", name: "starts_at" })
  startsAt!: Date;

  @Column({ type: "integer" })
  capacity!: number;

  @Column({ type: "integer", name: "slots_taken", default: 0 })
  slotsTaken!: number;

  @ManyToOne(() => Club, (clubs) => clubs.races)
  @JoinColumn({ name: "club_id" })
  club!: Club;

  @OneToMany(() => Registration, (registrations) => registrations.race)
  registrations!: Registration[];
}
