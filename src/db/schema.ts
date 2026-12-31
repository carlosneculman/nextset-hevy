import {
  pgTable,
  uuid,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  hevyUserId: text("hevy_user_id").notNull().unique(),
  email: text("email"),
  displayName: text("display_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const oauthTokens = pgTable("oauth_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  accessTokenEncrypted: text("access_token_encrypted").notNull(),
  refreshTokenEncrypted: text("refresh_token_encrypted"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  scope: text("scope"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const progressionRules = pgTable(
  "progression_rules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    exerciseTemplateId: text("exercise_template_id").notNull(),
    exerciseTitle: text("exercise_title").notNull(),
    minReps: integer("min_reps").notNull().default(8),
    maxReps: integer("max_reps").notNull().default(12),
    targetSets: integer("target_sets").notNull().default(3),
    incrementKg: doublePrecision("increment_kg").notNull().default(2.5),
    deloadPercent: integer("deload_percent").notNull().default(10),
    plateauSessions: integer("plateau_sessions").notNull().default(3),
    autoPin: boolean("auto_pin").notNull().default(true),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("progression_rules_user_exercise_idx").on(
      table.userId,
      table.exerciseTemplateId
    ),
  ]
);

export const exerciseCache = pgTable(
  "exercise_cache",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    exerciseTemplateId: text("exercise_template_id").notNull(),
    lastWeightKg: doublePrecision("last_weight_kg"),
    lastReps: jsonb("last_reps").$type<number[]>().default([]).notNull(),
    lastWorkoutDate: timestamp("last_workout_date", { withTimezone: true }),
    sessionsStalled: integer("sessions_stalled").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("exercise_cache_user_exercise_idx").on(
      table.userId,
      table.exerciseTemplateId
    ),
  ]
);