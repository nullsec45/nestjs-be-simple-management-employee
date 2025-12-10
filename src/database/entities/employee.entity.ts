import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum Gender {
    MALE = 'L',
    FEMALE = 'P',
}

@Entity('employees')
export class Employee {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'varchar', length: 100 })
    position: string;

    @Column({ type: 'varchar', length: 100 })
    division: string;

    @Column({ type: 'date', name: 'join_date' })
    joinDate: Date; 

    @Column({ type: 'date', name: 'resign_date', nullable: true })
    resignDate: Date; 

    @Column({
        type: 'enum',
        enum: Gender,
    })
    gender: Gender; 

    @Column({ type: 'text' })
    address: string;

    @Column({ type: 'varchar', nullable: true })
    photo: string; 

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}