import { Column, Entity, OneToMany } from "typeorm";
import { Registration } from "./registration.entity";
import { Membership } from "./membership.entity";
import { BaseExtendingEntity } from "./base.entity";

@Entity("users")
export class User extends BaseExtendingEntity {
  @Column()
  name!: string;

  @Column()
  email!: string;

  @Column({ name: "password_hash", select: false })
  passwordHash!: string;

  @OneToMany(() => Registration, (registrations) => registrations.user)
  registrations!: Registration[];

  @OneToMany(() => Membership, (memberships) => memberships.user)
  memberships!: Membership[];
}
