import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  priority: text("priority", { enum: ["low", "medium", "high"] }).notNull().default("medium"),
  done: boolean("done").notNull().default(false),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
});

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull().unique(),
  content: text("content").notNull().default(""),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
});

export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

export const calendarEvents = pgTable("calendar_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  title: text("title").notNull(),
  time: text("time"),
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
});

export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;

export const fairyCustomizations = pgTable("fairy_customizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  page: text("page", { enum: ["affirmations", "tasks", "journal", "calendar", "tips", "lantern", "food", "progress"] }).notNull().unique(),
  dressColor: text("dress_color").notNull().default("#8b5cf6"),
  wingColor: text("wing_color").notNull().default("#f0abfc"),
  wingStyle: text("wing_style", { enum: ["butterfly", "dragonfly", "sparkle"] }).notNull().default("butterfly"),
  glowColor: text("glow_color").notNull().default("#ffffff"),
});

export const insertFairyCustomizationSchema = createInsertSchema(fairyCustomizations).omit({
  id: true,
});

export type InsertFairyCustomization = z.infer<typeof insertFairyCustomizationSchema>;
export type FairyCustomization = typeof fairyCustomizations.$inferSelect;

export const moodEntries = pgTable("mood_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull().unique(),
  mood: text("mood", { enum: ["happy", "sad", "neutral", "stressed", "excited", "calm", "tired"] }).notNull(),
  note: text("note"),
  sleepQuality: integer("sleep_quality"),
});

export const insertMoodEntrySchema = createInsertSchema(moodEntries).omit({
  id: true,
});

export type InsertMoodEntry = z.infer<typeof insertMoodEntrySchema>;
export type MoodEntry = typeof moodEntries.$inferSelect;

export const wishes = pgTable("wishes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertWishSchema = createInsertSchema(wishes).omit({
  id: true,
});

export type InsertWish = z.infer<typeof insertWishSchema>;
export type Wish = typeof wishes.$inferSelect;

export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: text("habit_id").notNull().unique(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(0),
  count: integer("count").notNull().default(0),
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
});

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;

export const periodEntries = pgTable("period_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull().unique(),
  flowType: text("flow_type", { enum: ["period", "light", "heavy"] }).notNull(),
  painLevel: integer("pain_level"),
});

export const insertPeriodEntrySchema = createInsertSchema(periodEntries).omit({
  id: true,
});

export type InsertPeriodEntry = z.infer<typeof insertPeriodEntrySchema>;
export type PeriodEntry = typeof periodEntries.$inferSelect;

export const habitCompletions = pgTable("habit_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitName: text("habit_name").notNull(),
  date: text("date").notNull(),
});

export const insertHabitCompletionSchema = createInsertSchema(habitCompletions).omit({
  id: true,
});

export type InsertHabitCompletion = z.infer<typeof insertHabitCompletionSchema>;
export type HabitCompletion = typeof habitCompletions.$inferSelect;

export const weeklyTasks = pgTable("weekly_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  date: text("date").notNull(),
  done: boolean("done").notNull().default(false),
});

export const insertWeeklyTaskSchema = createInsertSchema(weeklyTasks).omit({
  id: true,
});

export type InsertWeeklyTask = z.infer<typeof insertWeeklyTaskSchema>;
export type WeeklyTask = typeof weeklyTasks.$inferSelect;

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  done: boolean("done").notNull().default(false),
  weekStart: text("week_start").notNull(),
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
});

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Note = typeof notes.$inferSelect;

export const foodEntries = pgTable("food_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  mealType: text("meal_type", { enum: ["breakfast", "lunch", "dinner", "snack"] }).notNull(),
  foodName: text("food_name").notNull(),
  notes: text("notes"),
});

export const insertFoodEntrySchema = createInsertSchema(foodEntries).omit({
  id: true,
});

export type InsertFoodEntry = z.infer<typeof insertFoodEntrySchema>;
export type FoodEntry = typeof foodEntries.$inferSelect;

export const customHabits = pgTable("custom_habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
});

export const insertCustomHabitSchema = createInsertSchema(customHabits).omit({
  id: true,
});

export type InsertCustomHabit = z.infer<typeof insertCustomHabitSchema>;
export type CustomHabit = typeof customHabits.$inferSelect;
