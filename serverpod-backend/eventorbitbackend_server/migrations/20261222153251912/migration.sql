BEGIN;

--
-- ACTION CREATE TABLE
--
CREATE TABLE "saved_plan" (
    "id" bigserial PRIMARY KEY,
    "planId" text NOT NULL,
    "clientId" text NOT NULL,
    "name" text NOT NULL,
    "city" text NOT NULL,
    "people" bigint NOT NULL,
    "startTime" text NOT NULL,
    "itemsJson" text NOT NULL,
    "total" double precision NOT NULL,
    "createdAt" timestamp without time zone NOT NULL,
    "updatedAt" timestamp without time zone NOT NULL
);

-- Indexes
CREATE INDEX "saved_plan_client_idx" ON "saved_plan" USING btree ("clientId");
CREATE UNIQUE INDEX "saved_plan_client_plan_unique_idx" ON "saved_plan" USING btree ("clientId", "planId");


--
-- MIGRATION VERSION FOR eventorbitbackend
--
INSERT INTO "serverpod_migrations" ("module", "version", "timestamp")
    VALUES ('eventorbitbackend', '20261222153251912', now())
    ON CONFLICT ("module")
    DO UPDATE SET "version" = '20261222153251912', "timestamp" = now();

--
-- MIGRATION VERSION FOR serverpod
--
INSERT INTO "serverpod_migrations" ("module", "version", "timestamp")
    VALUES ('serverpod', '20261016112037532', now())
    ON CONFLICT ("module")
    DO UPDATE SET "version" = '20261016112037532', "timestamp" = now();

--
-- MIGRATION VERSION FOR serverpod_auth_idp
--
INSERT INTO "serverpod_migrations" ("module", "version", "timestamp")
    VALUES ('serverpod_auth_idp', '20261125164232178', now())
    ON CONFLICT ("module")
    DO UPDATE SET "version" = '20261125164232178', "timestamp" = now();

--
-- MIGRATION VERSION FOR serverpod_auth_core
--
INSERT INTO "serverpod_migrations" ("module", "version", "timestamp")
    VALUES ('serverpod_auth_core', '20261016112140362', now())
    ON CONFLICT ("module")
    DO UPDATE SET "version" = '20261016112140362', "timestamp" = now();


COMMIT;
