import {
  Entity,
  Column,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'job_posts' })
@Index(['jobpostingID'], { unique: true })
export class JobPostEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  jobpostingID: string;

  @Column()
  jobcode: string;

  @Column()
  designation: string;

  @Column('text')
  jobdescription: string;

  @Column()
  experience: string;

  @Column()
  job_url: string;

  @Column()
  bu: string;

  @Column()
  posted: string;

  @Column()
  timestamp: string;

  @Column()
  originalBu: string;
}
