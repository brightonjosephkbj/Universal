import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Downloads table - tracks all download tasks
export const downloads = mysqlTable("downloads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  url: text("url").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  platform: varchar("platform", { length: 50 }).notNull(), // youtube, tiktok, instagram, etc.
  status: mysqlEnum("status", ["pending", "downloading", "completed", "failed", "paused"]).default("pending").notNull(),
  format: varchar("format", { length: 20 }).notNull(), // mp4, mp3, mkv, etc.
  quality: varchar("quality", { length: 50 }), // 1080p, 720p, 320kbps, etc.
  fileSize: int("fileSize"), // in bytes
  filePath: text("filePath"), // local storage path
  progress: int("progress").default(0), // percentage 0-100
  speed: decimal("speed", { precision: 10, scale: 2 }), // MB/s
  eta: int("eta"), // seconds remaining
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Download = typeof downloads.$inferSelect;
export type InsertDownload = typeof downloads.$inferInsert;

// Library table - tracks downloaded media files
export const library = mysqlTable("library", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  downloadId: int("downloadId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["video", "audio", "podcast", "image"]).notNull(),
  source: varchar("source", { length: 50 }), // youtube, tiktok, etc.
  format: varchar("format", { length: 20 }).notNull(),
  quality: varchar("quality", { length: 50 }),
  fileSize: int("fileSize"),
  filePath: text("filePath").notNull(),
  duration: int("duration"), // seconds
  thumbnail: text("thumbnail"), // URL or path
  artist: varchar("artist", { length: 255 }),
  album: varchar("album", { length: 255 }),
  genre: varchar("genre", { length: 100 }),
  lyrics: text("lyrics"),
  metadata: json("metadata"), // additional metadata as JSON
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LibraryItem = typeof library.$inferSelect;
export type InsertLibraryItem = typeof library.$inferInsert;

// Playlists table
export const playlists = mysqlTable("playlists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  isPublic: boolean("isPublic").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylist = typeof playlists.$inferInsert;

// Playlist items (many-to-many relationship)
export const playlistItems = mysqlTable("playlistItems", {
  id: int("id").autoincrement().primaryKey(),
  playlistId: int("playlistId").notNull(),
  libraryId: int("libraryId").notNull(),
  position: int("position").notNull(),
  addedAt: timestamp("addedAt").defaultNow().notNull(),
});

export type PlaylistItem = typeof playlistItems.$inferSelect;
export type InsertPlaylistItem = typeof playlistItems.$inferInsert;

// Conversion tasks table
export const conversionTasks = mysqlTable("conversionTasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  libraryId: int("libraryId").notNull(),
  inputFormat: varchar("inputFormat", { length: 20 }).notNull(),
  outputFormat: varchar("outputFormat", { length: 20 }).notNull(),
  conversionType: varchar("conversionType", { length: 50 }).notNull(), // video-to-audio, trim, merge, etc.
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  progress: int("progress").default(0),
  options: json("options"), // conversion-specific options
  outputFilePath: text("outputFilePath"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ConversionTask = typeof conversionTasks.$inferSelect;
export type InsertConversionTask = typeof conversionTasks.$inferInsert;

// User settings table
export const userSettings = mysqlTable("userSettings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  defaultFormat: varchar("defaultFormat", { length: 20 }).default("mp4"),
  defaultQuality: varchar("defaultQuality", { length: 50 }).default("720p"),
  maxSimultaneousDownloads: int("maxSimultaneousDownloads").default(3),
  bandwidthLimit: int("bandwidthLimit"), // in MB/s, null = unlimited
  autoRetry: boolean("autoRetry").default(true),
  retryCount: int("retryCount").default(3),
  theme: mysqlEnum("theme", ["light", "dark", "auto"]).default("auto"),
  language: varchar("language", { length: 10 }).default("en"),
  notificationsEnabled: boolean("notificationsEnabled").default(true),
  parentalControlsEnabled: boolean("parentalControlsEnabled").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = typeof userSettings.$inferInsert;
