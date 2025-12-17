import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertJournalEntrySchema, insertCalendarEventSchema, insertFairyCustomizationSchema, insertMoodEntrySchema, insertWishSchema, insertHabitSchema, insertPeriodEntrySchema, insertWeeklyTaskSchema, insertNoteSchema, insertFoodEntrySchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth middleware - Reference: blueprint:javascript_log_in_with_replit
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Update user profile
  app.patch('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, profileImageUrl } = req.body;
      
      // Get existing user first to preserve other fields
      const existingUser = await storage.getUser(userId);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const user = await storage.upsertUser({
        ...existingUser,
        id: userId,
        firstName: firstName !== undefined ? firstName : existingUser.firstName,
        lastName: lastName !== undefined ? lastName : existingUser.lastName,
        profileImageUrl: profileImageUrl !== undefined ? profileImageUrl : existingUser.profileImageUrl,
      });
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Delete user account
  app.delete('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteUser(userId);
      req.logout(() => {
        res.json({ message: "Account deleted successfully" });
      });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete account" });
    }
  });

  // Task routes
  
  // Get all tasks
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  // Create a new task
  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedTask = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedTask);
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  // Update a task
  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      
      if (!task) {
        res.status(404).json({ error: "Task not found" });
        return;
      }
      
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  // Delete a task
  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteTask(id);
      
      if (!success) {
        res.status(404).json({ error: "Task not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Journal routes
  
  // Get journal entry by date
  app.get("/api/journal/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const entry = await storage.getJournalEntry(date);
      if (!entry) {
        res.json({ date, content: "" });
        return;
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching journal entry:", error);
      res.status(500).json({ error: "Failed to fetch journal entry" });
    }
  });

  // Save journal entry
  app.post("/api/journal", async (req, res) => {
    try {
      const validatedEntry = insertJournalEntrySchema.parse(req.body);
      const entry = await storage.saveJournalEntry(validatedEntry);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error saving journal entry:", error);
      res.status(400).json({ error: "Invalid journal entry data" });
    }
  });

  // Delete journal entry
  app.delete("/api/journal/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const success = await storage.deleteJournalEntry(date);
      
      if (!success) {
        res.status(404).json({ error: "Journal entry not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting journal entry:", error);
      res.status(500).json({ error: "Failed to delete journal entry" });
    }
  });

  // Calendar routes
  
  // Get all calendar events
  app.get("/api/calendar", async (req, res) => {
    try {
      const events = await storage.getAllCalendarEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ error: "Failed to fetch calendar events" });
    }
  });

  // Get events for a specific date
  app.get("/api/calendar/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const events = await storage.getCalendarEvents(date);
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ error: "Failed to fetch calendar events" });
    }
  });

  // Create a calendar event
  app.post("/api/calendar", async (req, res) => {
    try {
      const validatedEvent = insertCalendarEventSchema.parse(req.body);
      const event = await storage.createCalendarEvent(validatedEvent);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating calendar event:", error);
      res.status(400).json({ error: "Invalid calendar event data" });
    }
  });

  // Update a calendar event
  app.patch("/api/calendar/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const event = await storage.updateCalendarEvent(id, req.body);
      
      if (!event) {
        res.status(404).json({ error: "Calendar event not found" });
        return;
      }
      
      res.json(event);
    } catch (error) {
      console.error("Error updating calendar event:", error);
      res.status(400).json({ error: "Failed to update calendar event" });
    }
  });

  // Delete a calendar event
  app.delete("/api/calendar/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteCalendarEvent(id);
      
      if (!success) {
        res.status(404).json({ error: "Calendar event not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting calendar event:", error);
      res.status(500).json({ error: "Failed to delete calendar event" });
    }
  });

  // Fairy customization routes
  
  // Get all fairy customizations
  app.get("/api/fairy-customizations", async (req, res) => {
    try {
      const customizations = await storage.getAllFairyCustomizations();
      res.json(customizations);
    } catch (error) {
      console.error("Error fetching fairy customizations:", error);
      res.status(500).json({ error: "Failed to fetch fairy customizations" });
    }
  });

  // Get fairy customization for a specific page
  app.get("/api/fairy-customizations/:page", async (req, res) => {
    try {
      const { page } = req.params;
      const customization = await storage.getFairyCustomization(page);
      if (!customization) {
        res.json({
          page,
          dressColor: "#8b5cf6",
          wingColor: "#f0abfc",
          wingStyle: "butterfly",
          glowColor: "#ffffff"
        });
        return;
      }
      res.json(customization);
    } catch (error) {
      console.error("Error fetching fairy customization:", error);
      res.status(500).json({ error: "Failed to fetch fairy customization" });
    }
  });

  // Save fairy customization
  app.post("/api/fairy-customizations", async (req, res) => {
    try {
      const validatedCustomization = insertFairyCustomizationSchema.parse(req.body);
      const customization = await storage.saveFairyCustomization(validatedCustomization);
      res.status(201).json(customization);
    } catch (error) {
      console.error("Error saving fairy customization:", error);
      res.status(400).json({ error: "Invalid fairy customization data" });
    }
  });

  // Mood entry routes
  
  // Get all mood entries
  app.get("/api/mood", async (req, res) => {
    try {
      const entries = await storage.getMoodEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching mood entries:", error);
      res.status(500).json({ error: "Failed to fetch mood entries" });
    }
  });

  // Get mood entry by date
  app.get("/api/mood/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const entry = await storage.getMoodEntry(date);
      if (!entry) {
        res.json({ date, mood: null, note: null, sleepQuality: null });
        return;
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching mood entry:", error);
      res.status(500).json({ error: "Failed to fetch mood entry" });
    }
  });

  // Save mood entry (upsert by date)
  app.post("/api/mood", async (req, res) => {
    try {
      const validatedEntry = insertMoodEntrySchema.parse(req.body);
      const entry = await storage.saveMoodEntry(validatedEntry);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error saving mood entry:", error);
      res.status(400).json({ error: "Invalid mood entry data" });
    }
  });

  // Wish routes
  
  // Get all wishes
  app.get("/api/wishes", async (req, res) => {
    try {
      const wishes = await storage.getWishes();
      res.json(wishes);
    } catch (error) {
      console.error("Error fetching wishes:", error);
      res.status(500).json({ error: "Failed to fetch wishes" });
    }
  });

  // Create a new wish
  app.post("/api/wishes", async (req, res) => {
    try {
      const validatedWish = insertWishSchema.parse(req.body);
      const wish = await storage.createWish(validatedWish);
      res.status(201).json(wish);
    } catch (error) {
      console.error("Error creating wish:", error);
      res.status(400).json({ error: "Invalid wish data" });
    }
  });

  // Habit routes
  
  // Get all habits
  app.get("/api/habits", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      res.json(habits);
    } catch (error) {
      console.error("Error fetching habits:", error);
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  // Save habit (upsert)
  app.post("/api/habits", async (req, res) => {
    try {
      const validatedHabit = insertHabitSchema.parse(req.body);
      const habit = await storage.saveHabit(validatedHabit);
      res.status(201).json(habit);
    } catch (error) {
      console.error("Error saving habit:", error);
      res.status(400).json({ error: "Invalid habit data" });
    }
  });

  // Period entry routes
  
  // Get all period entries
  app.get("/api/period", async (req, res) => {
    try {
      const entries = await storage.getPeriodEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching period entries:", error);
      res.status(500).json({ error: "Failed to fetch period entries" });
    }
  });

  // Get period entry by date
  app.get("/api/period/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const entry = await storage.getPeriodEntry(date);
      if (!entry) {
        res.json({ date, flowType: null });
        return;
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching period entry:", error);
      res.status(500).json({ error: "Failed to fetch period entry" });
    }
  });

  // Save period entry (upsert by date)
  app.post("/api/period", async (req, res) => {
    try {
      const validatedEntry = insertPeriodEntrySchema.parse(req.body);
      const entry = await storage.savePeriodEntry(validatedEntry);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error saving period entry:", error);
      res.status(400).json({ error: "Invalid period entry data" });
    }
  });

  // Delete period entry
  app.delete("/api/period/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const success = await storage.deletePeriodEntry(date);
      
      if (!success) {
        res.status(404).json({ error: "Period entry not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting period entry:", error);
      res.status(500).json({ error: "Failed to delete period entry" });
    }
  });

  // Save pain level for a date
  app.post("/api/period/pain", async (req, res) => {
    try {
      const { date, painLevel } = req.body;
      if (!date) {
        res.status(400).json({ error: "Date is required" });
        return;
      }
      const entry = await storage.savePainLevel(date, painLevel);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error saving pain level:", error);
      res.status(400).json({ error: "Failed to save pain level" });
    }
  });

  // Habit completion routes
  
  // Get all habit completions
  app.get("/api/habit-completions", async (req, res) => {
    try {
      const completions = await storage.getHabitCompletions();
      res.json(completions);
    } catch (error) {
      console.error("Error fetching habit completions:", error);
      res.status(500).json({ error: "Failed to fetch habit completions" });
    }
  });

  // Toggle habit completion for a date
  app.post("/api/habit-completions/toggle", async (req, res) => {
    try {
      const { habitName, date } = req.body;
      if (!habitName || !date) {
        res.status(400).json({ error: "habitName and date are required" });
        return;
      }
      const isCompleted = await storage.toggleHabitCompletion(habitName, date);
      res.json({ habitName, date, completed: isCompleted });
    } catch (error) {
      console.error("Error toggling habit completion:", error);
      res.status(500).json({ error: "Failed to toggle habit completion" });
    }
  });

  // Weekly task routes
  
  // Get all weekly tasks
  app.get("/api/weekly-tasks", async (req, res) => {
    try {
      const tasks = await storage.getWeeklyTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching weekly tasks:", error);
      res.status(500).json({ error: "Failed to fetch weekly tasks" });
    }
  });

  // Create a weekly task
  app.post("/api/weekly-tasks", async (req, res) => {
    try {
      const validatedTask = insertWeeklyTaskSchema.parse(req.body);
      const task = await storage.createWeeklyTask(validatedTask);
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating weekly task:", error);
      res.status(400).json({ error: "Invalid weekly task data" });
    }
  });

  // Update a weekly task
  app.patch("/api/weekly-tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const task = await storage.updateWeeklyTask(id, req.body);
      
      if (!task) {
        res.status(404).json({ error: "Weekly task not found" });
        return;
      }
      
      res.json(task);
    } catch (error) {
      console.error("Error updating weekly task:", error);
      res.status(400).json({ error: "Failed to update weekly task" });
    }
  });

  // Delete a weekly task
  app.delete("/api/weekly-tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteWeeklyTask(id);
      
      if (!success) {
        res.status(404).json({ error: "Weekly task not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting weekly task:", error);
      res.status(500).json({ error: "Failed to delete weekly task" });
    }
  });

  // Notes routes
  
  // Get notes for a specific week
  app.get("/api/notes", async (req, res) => {
    try {
      const { weekStart } = req.query;
      const notes = await storage.getNotes(weekStart as string | undefined);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ error: "Failed to fetch notes" });
    }
  });

  // Create a note
  app.post("/api/notes", async (req, res) => {
    try {
      const validatedNote = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedNote);
      res.status(201).json(note);
    } catch (error) {
      console.error("Error creating note:", error);
      res.status(400).json({ error: "Invalid note data" });
    }
  });

  // Update a note
  app.patch("/api/notes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const note = await storage.updateNote(id, req.body);
      
      if (!note) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      
      res.json(note);
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(400).json({ error: "Failed to update note" });
    }
  });

  // Delete a note
  app.delete("/api/notes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteNote(id);
      
      if (!success) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting note:", error);
      res.status(500).json({ error: "Failed to delete note" });
    }
  });

  // Food entry routes
  
  // Get food entries (optionally by date)
  app.get("/api/food", async (req, res) => {
    try {
      const { date } = req.query;
      const entries = await storage.getFoodEntries(date as string | undefined);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching food entries:", error);
      res.status(500).json({ error: "Failed to fetch food entries" });
    }
  });

  // Create a food entry
  app.post("/api/food", async (req, res) => {
    try {
      const validatedEntry = insertFoodEntrySchema.parse(req.body);
      const entry = await storage.createFoodEntry(validatedEntry);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating food entry:", error);
      res.status(400).json({ error: "Invalid food entry data" });
    }
  });

  // Update a food entry
  app.patch("/api/food/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const entry = await storage.updateFoodEntry(id, req.body);
      
      if (!entry) {
        res.status(404).json({ error: "Food entry not found" });
        return;
      }
      
      res.json(entry);
    } catch (error) {
      console.error("Error updating food entry:", error);
      res.status(400).json({ error: "Failed to update food entry" });
    }
  });

  // Delete a food entry
  app.delete("/api/food/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteFoodEntry(id);
      
      if (!success) {
        res.status(404).json({ error: "Food entry not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting food entry:", error);
      res.status(500).json({ error: "Failed to delete food entry" });
    }
  });

  // Custom habit routes
  
  // Get all custom habits
  app.get("/api/custom-habits", async (req, res) => {
    try {
      const habits = await storage.getCustomHabits();
      res.json(habits);
    } catch (error) {
      console.error("Error fetching custom habits:", error);
      res.status(500).json({ error: "Failed to fetch custom habits" });
    }
  });

  // Create a custom habit
  app.post("/api/custom-habits", async (req, res) => {
    try {
      const { name } = req.body;
      if (!name || typeof name !== 'string') {
        res.status(400).json({ error: "Name is required" });
        return;
      }
      const habit = await storage.createCustomHabit(name);
      res.status(201).json(habit);
    } catch (error) {
      console.error("Error creating custom habit:", error);
      res.status(400).json({ error: "Invalid habit data" });
    }
  });

  // Update a custom habit
  app.patch("/api/custom-habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;
      if (!name || typeof name !== 'string') {
        res.status(400).json({ error: "Name is required" });
        return;
      }
      const habit = await storage.updateCustomHabit(id, name);
      
      if (!habit) {
        res.status(404).json({ error: "Custom habit not found" });
        return;
      }
      
      res.json(habit);
    } catch (error) {
      console.error("Error updating custom habit:", error);
      res.status(400).json({ error: "Failed to update custom habit" });
    }
  });

  // Delete a custom habit
  app.delete("/api/custom-habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteCustomHabit(id);
      
      if (!success) {
        res.status(404).json({ error: "Custom habit not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting custom habit:", error);
      res.status(500).json({ error: "Failed to delete custom habit" });
    }
  });

  // Progress Report - get all stats for sharing
  app.get("/api/progress-report", async (req, res) => {
    try {
      const [tasks, wishes, habits, habitCompletions, moodEntries, journalDates, foodEntries] = await Promise.all([
        storage.getTasks(),
        storage.getWishes(),
        storage.getHabits(),
        storage.getHabitCompletions(),
        storage.getMoodEntries(),
        storage.getWeeklyTasks(),
        storage.getFoodEntries()
      ]);

      const completedTasks = tasks.filter(t => t.done).length;
      const totalTasks = tasks.length;
      const totalWishes = wishes.length;
      const totalHabitCompletions = habitCompletions.length;
      const journalEntryCount = journalDates.length;
      const totalMealsLogged = foodEntries.length;
      
      // Find most common mood
      const moodCounts: Record<string, number> = {};
      moodEntries.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
      });
      const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

      // Calculate streak (consecutive days with any activity)
      const today = new Date();
      let streak = 0;
      const activityDates = new Set([
        ...habitCompletions.map(h => h.date),
        ...moodEntries.map(m => m.date),
        ...journalDates.map(j => j.date)
      ]);
      
      for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        if (activityDates.has(dateStr)) {
          streak++;
        } else if (i > 0) {
          break;
        }
      }

      res.json({
        completedTasks,
        totalTasks,
        totalWishes,
        totalHabitCompletions,
        journalEntryCount,
        totalMealsLogged,
        topMood,
        streak,
        generatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error generating progress report:", error);
      res.status(500).json({ error: "Failed to generate progress report" });
    }
  });

  return httpServer;
}
