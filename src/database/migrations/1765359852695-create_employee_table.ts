import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateEmployeeTable1765359852695 implements MigrationInterface {
    name = 'CreateEmployeeTable1765359852695'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."employees_gender_enum" AS ENUM('L', 'P')`);
        await queryRunner.query(`CREATE TABLE "employees" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(150) NOT NULL, "position" character varying(100) NOT NULL, "division" character varying(100) NOT NULL, "join_date" date NOT NULL, "resign_date" date, "gender" "public"."employees_gender_enum" NOT NULL, "address" text NOT NULL, "photo" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "employees"`);
        await queryRunner.query(`DROP TYPE "public"."employees_gender_enum"`);
    }

}
