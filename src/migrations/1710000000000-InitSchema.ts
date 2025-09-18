import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1710000000000 implements MigrationInterface {
  name = 'InitSchema1710000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);

    await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('user','staff','admin')`);
    await queryRunner.query(`CREATE TYPE "public"."users_status_enum" AS ENUM('active','suspended','deleted')`);
    await queryRunner.query(`CREATE TYPE "public"."sign_types_category_enum" AS ENUM('regulatory','warning','informational','other')`);
    await queryRunner.query(`CREATE TYPE "public"."traffic_signs_source_enum" AS ENUM('submission','admin','import')`);
    await queryRunner.query(`CREATE TYPE "public"."submissions_action_enum" AS ENUM('add','update','remove')`);
    await queryRunner.query(`CREATE TYPE "public"."submissions_status_enum" AS ENUM('pending','accepted','rejected','under_review','expired')`);
    await queryRunner.query(`CREATE TYPE "public"."admin_reviews_decision_enum" AS ENUM('accept','reject','override_accept','override_reject')`);
    await queryRunner.query(`CREATE TYPE "public"."coin_transactions_tx_type_enum" AS ENUM('reward_submission','earn_vote','spend_submission','spend_map_access','topup','adjustment','penalty')`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "email" text NOT NULL UNIQUE,
        "password_hash" text NOT NULL,
        "role" "public"."users_role_enum" NOT NULL DEFAULT 'user',
        "status" "public"."users_status_enum" NOT NULL DEFAULT 'active',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user_profiles" (
        "user_id" uuid PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
        "display_name" text NOT NULL,
        "avatar_url" text,
        "reputation_score" numeric(6,3) NOT NULL DEFAULT 0,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "sign_types" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "code" text NOT NULL UNIQUE,
        "name" text NOT NULL,
        "category" "public"."sign_types_category_enum" NOT NULL,
        "description" text
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user_expertises" (
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "sign_type_id" uuid NOT NULL REFERENCES "sign_types"("id") ON DELETE CASCADE,
        "expertise_level" numeric(3,2) NOT NULL DEFAULT 0,
        PRIMARY KEY ("user_id","sign_type_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "traffic_signs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "sign_type_id" uuid NOT NULL REFERENCES "sign_types"("id"),
        "location" geometry(Point,4326) NOT NULL,
        "source" "public"."traffic_signs_source_enum" NOT NULL DEFAULT 'submission',
        "status" text NOT NULL DEFAULT 'active',
        "created_by" uuid REFERENCES "users"("id"),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "osm_feature_id" text
      )
    `);
    await queryRunner.query(`CREATE INDEX "traffic_signs_location_gix" ON "traffic_signs" USING GIST ("location")`);

    await queryRunner.query(`
      CREATE TABLE "submissions" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "action" "public"."submissions_action_enum" NOT NULL,
        "target_sign_id" uuid REFERENCES "traffic_signs"("id"),
        "proposed_sign_type_id" uuid REFERENCES "sign_types"("id"),
        "proposed_location" geometry(Point,4326),
        "description" text,
        "ai_label_id" uuid REFERENCES "sign_types"("id"),
        "ai_confidence" numeric(4,3),
        "status" "public"."submissions_status_enum" NOT NULL DEFAULT 'pending',
        "votes_count" int NOT NULL DEFAULT 0,
        "vote_score" numeric(8,3) NOT NULL DEFAULT 0,
        "voting_opened_at" timestamptz NOT NULL DEFAULT now(),
        "voting_closed_at" timestamptz,
        "threshold_applied" text,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CHECK (("action" <> 'add' AND "target_sign_id" IS NOT NULL) OR "action" = 'add'),
        CHECK (("action" = 'add' AND "proposed_location" IS NOT NULL) OR "action" <> 'add')
      )
    `);
    await queryRunner.query(`CREATE INDEX "submissions_location_gix" ON "submissions" USING GIST ("proposed_location")`);

    await queryRunner.query(`
      CREATE TABLE "submission_images" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "submission_id" uuid NOT NULL REFERENCES "submissions"("id") ON DELETE CASCADE,
        "url" text NOT NULL,
        "captured_at" timestamptz,
        "metadata" jsonb,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "votes" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "submission_id" uuid NOT NULL REFERENCES "submissions"("id") ON DELETE CASCADE,
        "voter_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "value" smallint NOT NULL,
        "weight" numeric(6,3) NOT NULL,
        "proximity_meters" numeric(10,2),
        "expertise_score" numeric(3,2),
        "reputation_score" numeric(6,3),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        UNIQUE ("submission_id","voter_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "admin_reviews" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "submission_id" uuid NOT NULL REFERENCES "submissions"("id") ON DELETE CASCADE,
        "admin_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
        "decision" "public"."admin_reviews_decision_enum" NOT NULL,
        "reason" text,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user_wallets" (
        "user_id" uuid PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
        "balance" int NOT NULL DEFAULT 0,
        "updated_at" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "coin_transactions" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "tx_type" "public"."coin_transactions_tx_type_enum" NOT NULL,
        "amount" int NOT NULL,
        "balance_after" int,
        "ref_type" text,
        "ref_id" uuid,
        "metadata" jsonb,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE INDEX "coin_tx_user_idx" ON "coin_transactions" ("user_id","created_at" DESC)`);

    await queryRunner.query(`
      CREATE TABLE "payments" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "provider" text NOT NULL,
        "provider_tx_id" text UNIQUE,
        "amount_usd" numeric(10,2) NOT NULL,
        "coins_credited" int NOT NULL,
        "status" text NOT NULL,
        "receipt_url" text,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "type" text NOT NULL,
        "payload" jsonb NOT NULL,
        "is_read" boolean NOT NULL DEFAULT false,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE INDEX "notifications_user_idx" ON "notifications" ("user_id","is_read","created_at" DESC)`);

    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "actor_id" uuid,
        "action" text NOT NULL,
        "entity_type" text,
        "entity_id" uuid,
        "metadata" jsonb,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "audit_logs"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "notifications_user_idx"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "payments"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "coin_tx_user_idx"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "coin_transactions"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_wallets"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "admin_reviews"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "votes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "submission_images"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "submissions_location_gix"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "submissions"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "traffic_signs_location_gix"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "traffic_signs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_expertises"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "sign_types"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_profiles"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);

    await queryRunner.query(`DROP TYPE IF EXISTS "public"."coin_transactions_tx_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."admin_reviews_decision_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."submissions_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."submissions_action_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."traffic_signs_source_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."sign_types_category_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_role_enum"`);
  }
}


