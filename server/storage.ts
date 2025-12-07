import { type User, type UpsertUser, type Task, type InsertTask, type JournalEntry, type InsertJournalEntry, type CalendarEvent, type InsertCalendarEvent, type FairyCustomization, type InsertFairyCustomization, type MoodEntry, type InsertMoodEntry, type Wish, type InsertWish, type Habit, type InsertHabit, type PeriodEntry, type InsertPeriodEntry, type HabitCompletion, type InsertHabitCompletion, type WeeklyTask, type InsertWeeklyTask, type Note, type InsertNote, type FoodEntry, type InsertFoodEntry, type CustomHabit, type InsertCustomHabit } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  deleteUser(id: string): Promise<boolean>;
  
  // Task operations
  getTasks(): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  
  // Journal operations
  getJournalEntry(date: string): Promise<JournalEntry | undefined>;
  saveJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  deleteJournalEntry(date: string): Promise<boolean>;
  
  // Calendar operations
  getCalendarEvents(date: string): Promise<CalendarEvent[]>;
  getAllCalendarEvents(): Promise<CalendarEvent[]>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  updateCalendarEvent(id: string, updates: Partial<InsertCalendarEvent>): Promise<CalendarEvent | undefined>;
  deleteCalendarEvent(id: string): Promise<boolean>;
  
  // Fairy customization operations
  getFairyCustomization(page: string): Promise<FairyCustomization | undefined>;
  getAllFairyCustomizations(): Promise<FairyCustomization[]>;
  saveFairyCustomization(customization: InsertFairyCustomization): Promise<FairyCustomization>;
  
  // Mood entry operations
  getMoodEntry(date: string): Promise<MoodEntry | undefined>;
  getMoodEntries(): Promise<MoodEntry[]>;
  saveMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  
  // Wish operations
  getWishes(): Promise<Wish[]>;
  createWish(wish: InsertWish): Promise<Wish>;
  
  // Habit operations
  getHabits(): Promise<Habit[]>;
  getHabit(habitId: string): Promise<Habit | undefined>;
  saveHabit(habit: InsertHabit): Promise<Habit>;
  
  // Period entry operations
  getPeriodEntries(): Promise<PeriodEntry[]>;
  getPeriodEntry(date: string): Promise<PeriodEntry | undefined>;
  savePeriodEntry(entry: InsertPeriodEntry): Promise<PeriodEntry>;
  deletePeriodEntry(date: string): Promise<boolean>;
  savePainLevel(date: string, painLevel: number | null): Promise<PeriodEntry>;
  
  // Habit completion operations
  getHabitCompletions(): Promise<HabitCompletion[]>;
  toggleHabitCompletion(habitName: string, date: string): Promise<boolean>;
  
  // Weekly task operations
  getWeeklyTasks(): Promise<WeeklyTask[]>;
  createWeeklyTask(task: InsertWeeklyTask): Promise<WeeklyTask>;
  updateWeeklyTask(id: string, updates: Partial<InsertWeeklyTask>): Promise<WeeklyTask | undefined>;
  deleteWeeklyTask(id: string): Promise<boolean>;
  
  // Notes operations
  getNotes(weekStart?: string): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, updates: Partial<InsertNote>): Promise<Note | undefined>;
  deleteNote(id: string): Promise<boolean>;
  
  // Food entry operations
  getFoodEntries(date?: string): Promise<FoodEntry[]>;
  createFoodEntry(entry: InsertFoodEntry): Promise<FoodEntry>;
  updateFoodEntry(id: string, updates: Partial<InsertFoodEntry>): Promise<FoodEntry | undefined>;
  deleteFoodEntry(id: string): Promise<boolean>;
  
  // Custom habit operations
  getCustomHabits(): Promise<CustomHabit[]>;
  createCustomHabit(name: string): Promise<CustomHabit>;
  updateCustomHabit(id: string, name: string): Promise<CustomHabit | undefined>;
  deleteCustomHabit(id: string): Promise<boolean>;
}

// Reference: blueprint:javascript_database
import { users, tasks, journalEntries, calendarEvents, fairyCustomizations, moodEntries, wishes, habits, periodEntries, habitCompletions, weeklyTasks, notes, foodEntries, customHabits } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async deleteUser(id: string): Promise<boolean> {
    await db.delete(users).where(eq(users.id, id));
    return true;
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values(insertTask)
      .returning();
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning();
    return result.length > 0;
  }

  async getJournalEntry(date: string): Promise<JournalEntry | undefined> {
    const [entry] = await db.select().from(journalEntries).where(eq(journalEntries.date, date));
    return entry || undefined;
  }

  async saveJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [result] = await db
      .insert(journalEntries)
      .values(entry)
      .onConflictDoUpdate({
        target: journalEntries.date,
        set: { content: entry.content },
      })
      .returning();
    return result;
  }

  async deleteJournalEntry(date: string): Promise<boolean> {
    const result = await db
      .delete(journalEntries)
      .where(eq(journalEntries.date, date))
      .returning();
    return result.length > 0;
  }

  async getCalendarEvents(date: string): Promise<CalendarEvent[]> {
    return db.select().from(calendarEvents).where(eq(calendarEvents.date, date));
  }

  async getAllCalendarEvents(): Promise<CalendarEvent[]> {
    return db.select().from(calendarEvents);
  }

  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    const [result] = await db.insert(calendarEvents).values(event).returning();
    return result;
  }

  async updateCalendarEvent(id: string, updates: Partial<InsertCalendarEvent>): Promise<CalendarEvent | undefined> {
    const [event] = await db
      .update(calendarEvents)
      .set(updates)
      .where(eq(calendarEvents.id, id))
      .returning();
    return event || undefined;
  }

  async deleteCalendarEvent(id: string): Promise<boolean> {
    const result = await db
      .delete(calendarEvents)
      .where(eq(calendarEvents.id, id))
      .returning();
    return result.length > 0;
  }

  async getFairyCustomization(page: string): Promise<FairyCustomization | undefined> {
    const [customization] = await db.select().from(fairyCustomizations).where(eq(fairyCustomizations.page, page as any));
    return customization || undefined;
  }

  async getAllFairyCustomizations(): Promise<FairyCustomization[]> {
    return db.select().from(fairyCustomizations);
  }

  async saveFairyCustomization(customization: InsertFairyCustomization): Promise<FairyCustomization> {
    const [result] = await db
      .insert(fairyCustomizations)
      .values(customization)
      .onConflictDoUpdate({
        target: fairyCustomizations.page,
        set: {
          dressColor: customization.dressColor,
          wingColor: customization.wingColor,
          wingStyle: customization.wingStyle,
          glowColor: customization.glowColor,
        },
      })
      .returning();
    return result;
  }

  async getMoodEntry(date: string): Promise<MoodEntry | undefined> {
    const [entry] = await db.select().from(moodEntries).where(eq(moodEntries.date, date));
    return entry || undefined;
  }

  async getMoodEntries(): Promise<MoodEntry[]> {
    return db.select().from(moodEntries).orderBy(desc(moodEntries.date));
  }

  async saveMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    const [result] = await db
      .insert(moodEntries)
      .values(entry)
      .onConflictDoUpdate({
        target: moodEntries.date,
        set: { mood: entry.mood, note: entry.note, sleepQuality: entry.sleepQuality },
      })
      .returning();
    return result;
  }

  async getWishes(): Promise<Wish[]> {
    return db.select().from(wishes).orderBy(desc(wishes.createdAt));
  }

  async createWish(wish: InsertWish): Promise<Wish> {
    const [result] = await db.insert(wishes).values(wish).returning();
    return result;
  }

  async getHabits(): Promise<Habit[]> {
    return db.select().from(habits);
  }

  async getHabit(habitId: string): Promise<Habit | undefined> {
    const [habit] = await db.select().from(habits).where(eq(habits.habitId, habitId));
    return habit || undefined;
  }

  async saveHabit(habit: InsertHabit): Promise<Habit> {
    const [result] = await db
      .insert(habits)
      .values(habit)
      .onConflictDoUpdate({
        target: habits.habitId,
        set: { level: habit.level, count: habit.count, name: habit.name },
      })
      .returning();
    return result;
  }

  async getPeriodEntries(): Promise<PeriodEntry[]> {
    return db.select().from(periodEntries).orderBy(desc(periodEntries.date));
  }

  async getPeriodEntry(date: string): Promise<PeriodEntry | undefined> {
    const [entry] = await db.select().from(periodEntries).where(eq(periodEntries.date, date));
    return entry || undefined;
  }

  async savePeriodEntry(entry: InsertPeriodEntry): Promise<PeriodEntry> {
    const [result] = await db
      .insert(periodEntries)
      .values(entry)
      .onConflictDoUpdate({
        target: periodEntries.date,
        set: { flowType: entry.flowType },
      })
      .returning();
    return result;
  }

  async deletePeriodEntry(date: string): Promise<boolean> {
    const result = await db
      .delete(periodEntries)
      .where(eq(periodEntries.date, date))
      .returning();
    return result.length > 0;
  }

  async savePainLevel(date: string, painLevel: number | null): Promise<PeriodEntry> {
    const existing = await this.getPeriodEntry(date);
    if (existing) {
      const [result] = await db
        .update(periodEntries)
        .set({ painLevel })
        .where(eq(periodEntries.date, date))
        .returning();
      return result;
    } else {
      const [result] = await db
        .insert(periodEntries)
        .values({ date, flowType: "period", painLevel })
        .returning();
      return result;
    }
  }

  async getHabitCompletions(): Promise<HabitCompletion[]> {
    return db.select().from(habitCompletions);
  }

  async toggleHabitCompletion(habitName: string, date: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(habitCompletions)
      .where(and(eq(habitCompletions.habitName, habitName), eq(habitCompletions.date, date)));
    
    if (existing) {
      await db
        .delete(habitCompletions)
        .where(eq(habitCompletions.id, existing.id));
      return false;
    } else {
      await db.insert(habitCompletions).values({ habitName, date });
      return true;
    }
  }

  async getWeeklyTasks(): Promise<WeeklyTask[]> {
    return db.select().from(weeklyTasks);
  }

  async createWeeklyTask(task: InsertWeeklyTask): Promise<WeeklyTask> {
    const [result] = await db.insert(weeklyTasks).values(task).returning();
    return result;
  }

  async updateWeeklyTask(id: string, updates: Partial<InsertWeeklyTask>): Promise<WeeklyTask | undefined> {
    const [task] = await db
      .update(weeklyTasks)
      .set(updates)
      .where(eq(weeklyTasks.id, id))
      .returning();
    return task || undefined;
  }

  async deleteWeeklyTask(id: string): Promise<boolean> {
    const result = await db
      .delete(weeklyTasks)
      .where(eq(weeklyTasks.id, id))
      .returning();
    return result.length > 0;
  }

  async getNotes(weekStart?: string): Promise<Note[]> {
    if (weekStart) {
      return db.select().from(notes).where(eq(notes.weekStart, weekStart));
    }
    return db.select().from(notes);
  }

  async createNote(note: InsertNote): Promise<Note> {
    const [result] = await db.insert(notes).values(note).returning();
    return result;
  }

  async updateNote(id: string, updates: Partial<InsertNote>): Promise<Note | undefined> {
    const [result] = await db
      .update(notes)
      .set(updates)
      .where(eq(notes.id, id))
      .returning();
    return result || undefined;
  }

  async deleteNote(id: string): Promise<boolean> {
    const result = await db
      .delete(notes)
      .where(eq(notes.id, id))
      .returning();
    return result.length > 0;
  }

  async getFoodEntries(date?: string): Promise<FoodEntry[]> {
    if (date) {
      return db.select().from(foodEntries).where(eq(foodEntries.date, date));
    }
    return db.select().from(foodEntries).orderBy(desc(foodEntries.date));
  }

  async createFoodEntry(entry: InsertFoodEntry): Promise<FoodEntry> {
    const [result] = await db.insert(foodEntries).values(entry).returning();
    return result;
  }

  async updateFoodEntry(id: string, updates: Partial<InsertFoodEntry>): Promise<FoodEntry | undefined> {
    const [result] = await db
      .update(foodEntries)
      .set(updates)
      .where(eq(foodEntries.id, id))
      .returning();
    return result || undefined;
  }

  async deleteFoodEntry(id: string): Promise<boolean> {
    const result = await db
      .delete(foodEntries)
      .where(eq(foodEntries.id, id))
      .returning();
    return result.length > 0;
  }

  async getCustomHabits(): Promise<CustomHabit[]> {
    return db.select().from(customHabits);
  }

  async createCustomHabit(name: string): Promise<CustomHabit> {
    const [result] = await db.insert(customHabits).values({ name }).returning();
    return result;
  }

  async updateCustomHabit(id: string, name: string): Promise<CustomHabit | undefined> {
    const [result] = await db
      .update(customHabits)
      .set({ name })
      .where(eq(customHabits.id, id))
      .returning();
    return result || undefined;
  }

  async deleteCustomHabit(id: string): Promise<boolean> {
    const result = await db
      .delete(customHabits)
      .where(eq(customHabits.id, id))
      .returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
