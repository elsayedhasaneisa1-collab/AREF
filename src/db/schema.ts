import { pgTable, serial, text, integer, boolean, jsonb, timestamp, uniqueIndex, index, uuid } from "drizzle-orm/pg-core";
import type { SavedQuestion, SiteSettings } from "@/lib/data";

// No anonymous/authenticated Data API policies. The application uses its server database connection.
export const settings = pgTable("site_settings", { id: integer("id").primaryKey(), value: jsonb("value").$type<SiteSettings>().notNull() }).enableRLS();
export const questions = pgTable("questions", { id: text("id").primaryKey(), text: text("text").notNull(), options: jsonb("options").$type<string[]>().notNull(), category: text("category").notNull() }).enableRLS();
export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull(), email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(), avatar: text("avatar").notNull().default("m1"), createdAt: timestamp("created_at").notNull().defaultNow(),
}).enableRLS();
export const userSessions = pgTable("user_sessions", {
  token: text("token").primaryKey(), userId: uuid("user_id").notNull().references(() => accounts.id, { onDelete: "cascade" }), expiresAt: timestamp("expires_at").notNull(),
}, (t) => [index("user_sessions_expiry").on(t.expiresAt)]).enableRLS();
export const challenges = pgTable("challenges", {
  id: text("id").primaryKey(), ownerName: text("owner_name").notNull(), title: text("title").notNull(),
  ownerToken: text("owner_token").notNull(), ownerId: uuid("owner_id").references(() => accounts.id, { onDelete: "set null" }),
  questions: jsonb("questions").$type<SavedQuestion[]>().notNull(), timer: integer("timer").notNull().default(0),
  isPublic: boolean("is_public").notNull().default(false), active: boolean("active").notNull().default(true), expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("challenges_owner_created").on(t.ownerId, t.createdAt)]).enableRLS();
export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(), challengeId: text("challenge_id").notNull().references(() => challenges.id, { onDelete: "cascade" }),
  name: text("name").notNull(), avatar: text("avatar").notNull().default("m1"), playerKey: text("player_key"),
  answers: jsonb("answers").$type<number[]>().notNull(), score: integer("score").notNull(), duration: integer("duration").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("attempt_name_challenge").on(t.challengeId, t.name), uniqueIndex("attempt_player_challenge").on(t.challengeId, t.playerKey), index("attempt_rank").on(t.challengeId,t.score.desc(),t.duration,t.createdAt)]).enableRLS();
// Admins live in the database (Supabase), never in environment variables.
// Passwords are bcrypt hashes produced by public.aref_hash_admin / verified by public.aref_verify_admin.
export const admins = pgTable("admins", {
  email: text("email").primaryKey(), passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("admin"), createdAt: timestamp("created_at").notNull().defaultNow(), updatedAt: timestamp("updated_at").notNull().defaultNow(),
}).enableRLS();
export const adminSessions = pgTable("admin_sessions", {
  token: text("token").primaryKey(), email: text("email"), expiresAt: timestamp("expires_at").notNull(), createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("admin_sessions_expiry").on(t.expiresAt)]).enableRLS();
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(), endpoint: text("endpoint").notNull(), p256dh: text("p256dh").notNull(), auth: text("auth").notNull(),
  role: text("role").notNull(), challengeId: text("challenge_id"), scope: text("scope").notNull().default(""), createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("push_endpoint_role_scope").on(t.endpoint,t.role,t.scope),index("push_role_challenge").on(t.role,t.challengeId)]).enableRLS();
export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(), kind: text("kind").notNull(), name: text("name"), email: text("email"), message: text("message").notNull(),
  status: text("status").notNull().default("new"), createdAt: timestamp("created_at").notNull().defaultNow(),
}).enableRLS();
export const appKeys = pgTable("app_keys", {
  id: integer("id").primaryKey(), vapidPublic: text("vapid_public").notNull(), vapidPrivate: text("vapid_private").notNull(), createdAt: timestamp("created_at").notNull().defaultNow(),
}).enableRLS();
export const rateBuckets = pgTable("rate_buckets", {
  key: text("key").primaryKey(), hits: integer("hits").notNull().default(1), expiresAt: timestamp("expires_at").notNull(),
}, (t) => [index("rate_bucket_expiry").on(t.expiresAt)]).enableRLS();
