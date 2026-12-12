import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

const ts = (name: string) =>
  integer(name, { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date());

export const profiles = sqliteTable("profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  targetYear: text("target_year").notNull().default("2027"),
  goalCollege: text("goal_college").notNull().default(""),
  createdAt: ts("created_at"),
});

export const resources = sqliteTable("resources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull().default(""),
  type: text("type").notNull().default("Notes"),
  year: text("year").notNull().default("2026"),
  difficulty: text("difficulty").notNull().default("Medium"),
  pages: integer("pages").notNull().default(12),
  description: text("description").notNull().default(""),
  preview: text("preview").notNull().default(""),
  illustrative: integer("illustrative").notNull().default(1),
  createdAt: ts("created_at"),
});

export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull().default(""),
  topic: text("topic").notNull().default(""),
  prompt: text("prompt").notNull(),
  options: text("options").notNull(), // JSON array of 4 strings
  answerIndex: integer("answer_index").notNull(),
  explanation: text("explanation").notNull().default(""),
  difficulty: text("difficulty").notNull().default("Medium"),
  createdAt: ts("created_at"),
});

export const mockAttempts = sqliteTable("mock_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  score: integer("score").notNull(),
  maxScore: integer("max_score").notNull(),
  correct: integer("correct").notNull(),
  wrong: integer("wrong").notNull(),
  skipped: integer("skipped").notNull(),
  accuracy: integer("accuracy").notNull(),
  secondsUsed: integer("seconds_used").notNull(),
  weakAreas: text("weak_areas").notNull().default(""),
  createdAt: ts("created_at"),
});

export const colleges = sqliteTable("colleges", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  kind: text("kind").notNull().default("Government"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  govtSeats: integer("govt_seats").notNull().default(0),
  managementSeats: integer("management_seats").notNull().default(0),
  nriSeats: integer("nri_seats").notNull().default(0),
  note: text("note").notNull().default(""),
  createdAt: ts("created_at"),
});

export const shortlists = sqliteTable("shortlists", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  collegeId: integer("college_id").notNull(),
  createdAt: ts("created_at"),
});

export const savedResources = sqliteTable("saved_resources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  resourceId: integer("resource_id").notNull(),
  createdAt: ts("created_at"),
});

export const announcements = sqliteTable("announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  tag: text("tag").notNull().default("Update"),
  createdAt: ts("created_at"),
});

export const teamMembers = sqliteTable("team_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull(),
  bio: text("bio").notNull().default(""),
  email: text("email").notNull().default(""),
  initials: text("initials").notNull().default("SP"),
  createdAt: ts("created_at"),
});

export const communityPosts = sqliteTable("community_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  author: text("author").notNull(),
  subject: text("subject").notNull().default("General"),
  title: text("title").notNull(),
  body: text("body").notNull(),
  replies: integer("replies").notNull().default(0),
  createdAt: ts("created_at"),
});

export const contactMessages = sqliteTable("contact_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: ts("created_at"),
});
