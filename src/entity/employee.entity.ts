import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'employees' })
@Index('uq_employees_employee_email', ['employee_email'], { unique: true })
@Index('uq_employees_worker_id', ['worker_id'], { unique: true })
export class EmployeeEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  employee_name!: string;

  @Column()
  employee_email!: string;

  @Column()
  username!: string;

  @Column({ nullable: true })
  legacy_employee_id?: string;

  @Column()
  worker_id!: string;
}
