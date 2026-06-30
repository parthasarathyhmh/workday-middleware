import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'workday_employee_master' })
@Index('uq_employees_employee_email_hash', ['employee_email_hash'], {
  unique: true,
})
@Index('uq_employees_username_hash', ['username_hash'], { unique: true })
@Index('uq_employees_worker_id', ['worker_id'], { unique: true })
export class EmployeeEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  employee_name!: string;

  @Column()
  employee_email!: string;

  @Column()
  employee_email_iv!: string;

  @Column()
  employee_email_tag!: string;

  @Column()
  employee_email_hash!: string;

  @Column()
  username!: string;

  @Column()
  username_iv!: string;

  @Column()
  username_tag!: string;

  @Column()
  username_hash!: string;

  @Column({ nullable: true })
  legacy_employee_id?: string;

  @Column()
  worker_id!: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  created_at!: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updated_at!: Date;
}
