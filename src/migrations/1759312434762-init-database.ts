import { MigrationInterface, QueryRunner } from "typeorm";

export class InitDatabase1759312434762 implements MigrationInterface {
    name = 'InitDatabase1759312434762'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "votes" ("vote_id" SERIAL NOT NULL, "submission_id" integer NOT NULL, "user_id" integer NOT NULL, "vote_value" integer NOT NULL, "weight" double precision NOT NULL DEFAULT '1', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_4a4c433e2e133e5b49b657fc660" UNIQUE ("submission_id", "user_id"), CONSTRAINT "PK_c6354f6c45a1b20cf439436939d" PRIMARY KEY ("vote_id"))`);
        await queryRunner.query(`CREATE TABLE "admin_actions" ("action_id" SERIAL NOT NULL, "admin_id" integer NOT NULL, "submission_id" integer NOT NULL, "action_type" character varying(20) NOT NULL, "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9e6fd60d492c3f4871143062097" PRIMARY KEY ("action_id"))`);
        await queryRunner.query(`CREATE TABLE "submissions" ("submission_id" SERIAL NOT NULL, "user_id" integer NOT NULL, "sign_type" character varying(50), "description" text, "location" geography(Point,4326), "image_url" text, "status" character varying(20) NOT NULL DEFAULT 'pending', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9d2b514f747142635edb10c1d3d" PRIMARY KEY ("submission_id"))`);
        await queryRunner.query(`CREATE TABLE "coin_transactions" ("transaction_id" SERIAL NOT NULL, "user_id" integer NOT NULL, "amount" integer NOT NULL, "transaction_type" character varying(20) NOT NULL, "description" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_e66902e5f8fa9ec2bb2e75a157b" PRIMARY KEY ("transaction_id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("user_id" SERIAL NOT NULL, "username" character varying(50) NOT NULL, "email" character varying(100) NOT NULL, "password_hash" text NOT NULL, "role" character varying(20) NOT NULL DEFAULT 'user', "reputation" integer NOT NULL DEFAULT '0', "expertise_level" integer NOT NULL DEFAULT '0', "coin_balance" integer NOT NULL DEFAULT '20', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_96aac72f1574b88752e9fb00089" PRIMARY KEY ("user_id"))`);
        await queryRunner.query(`CREATE TABLE "traffic_signs" ("sign_id" SERIAL NOT NULL, "sign_type" character varying(50) NOT NULL, "description" text, "location" geography(Point,4326) NOT NULL, "image_url" text, "status" character varying(20) NOT NULL DEFAULT 'active', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_de5f72d770ebeca31ab9661cea8" PRIMARY KEY ("sign_id"))`);
        await queryRunner.query(`ALTER TABLE "votes" ADD CONSTRAINT "FK_9dc7b258e56b1265fe608595447" FOREIGN KEY ("submission_id") REFERENCES "submissions"("submission_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "votes" ADD CONSTRAINT "FK_27be2cab62274f6876ad6a31641" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "admin_actions" ADD CONSTRAINT "FK_8ad18c5e0eba9afc41934142289" FOREIGN KEY ("admin_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "admin_actions" ADD CONSTRAINT "FK_89a1aec8aede00d42154d494958" FOREIGN KEY ("submission_id") REFERENCES "submissions"("submission_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submissions" ADD CONSTRAINT "FK_fca12c4ddd646dea4572c6815a9" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "coin_transactions" ADD CONSTRAINT "FK_e85b0a5bf336ec85a9c84c1c391" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "coin_transactions" DROP CONSTRAINT "FK_e85b0a5bf336ec85a9c84c1c391"`);
        await queryRunner.query(`ALTER TABLE "submissions" DROP CONSTRAINT "FK_fca12c4ddd646dea4572c6815a9"`);
        await queryRunner.query(`ALTER TABLE "admin_actions" DROP CONSTRAINT "FK_89a1aec8aede00d42154d494958"`);
        await queryRunner.query(`ALTER TABLE "admin_actions" DROP CONSTRAINT "FK_8ad18c5e0eba9afc41934142289"`);
        await queryRunner.query(`ALTER TABLE "votes" DROP CONSTRAINT "FK_27be2cab62274f6876ad6a31641"`);
        await queryRunner.query(`ALTER TABLE "votes" DROP CONSTRAINT "FK_9dc7b258e56b1265fe608595447"`);
        await queryRunner.query(`DROP TABLE "traffic_signs"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "coin_transactions"`);
        await queryRunner.query(`DROP TABLE "submissions"`);
        await queryRunner.query(`DROP TABLE "admin_actions"`);
        await queryRunner.query(`DROP TABLE "votes"`);
    }

}
