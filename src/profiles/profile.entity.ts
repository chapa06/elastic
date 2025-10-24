import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  description: string;

  @Column('text', { array: true })
  skills: string[];

  @Column()
  position: string;

  @Column()
  experience: number;
}
