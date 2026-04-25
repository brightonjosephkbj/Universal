import { eq, and, desc, asc, like, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, downloads, library, playlists, playlistItems, conversionTasks, userSettings } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER MANAGEMENT ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ DOWNLOADS ============

export async function createDownload(data: typeof downloads.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(downloads).values(data);
  return result[0].insertId;
}

export async function getUserDownloads(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(downloads.userId, userId)];
  if (status) {
    conditions.push(eq(downloads.status, status as any));
  }

  return db
    .select()
    .from(downloads)
    .where(and(...conditions))
    .orderBy(desc(downloads.createdAt));
}

export async function getDownloadById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(downloads)
    .where(and(eq(downloads.id, id), eq(downloads.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateDownload(id: number, userId: number, data: Partial<typeof downloads.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(downloads)
    .set(data)
    .where(and(eq(downloads.id, id), eq(downloads.userId, userId)));
}

export async function deleteDownload(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(downloads)
    .where(and(eq(downloads.id, id), eq(downloads.userId, userId)));
}

export async function getActiveDownloads(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(downloads)
    .where(
      and(
        eq(downloads.userId, userId),
        inArray(downloads.status, ["pending", "downloading", "paused"])
      )
    )
    .orderBy(desc(downloads.createdAt));
}

// ============ LIBRARY ============

export async function createLibraryItem(data: typeof library.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(library).values(data);
  return result[0].insertId;
}

export async function getUserLibrary(userId: number, type?: string, source?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(library.userId, userId)];
  if (type) {
    conditions.push(eq(library.type, type as any));
  }
  if (source) {
    conditions.push(eq(library.source, source));
  }

  return db
    .select()
    .from(library)
    .where(and(...conditions))
    .orderBy(desc(library.createdAt));
}

export async function searchLibrary(userId: number, query: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(library)
    .where(
      and(
        eq(library.userId, userId),
        like(library.title, `%${query}%`)
      )
    )
    .orderBy(desc(library.createdAt));
}

export async function getLibraryItemById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(library)
    .where(and(eq(library.id, id), eq(library.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateLibraryItem(id: number, userId: number, data: Partial<typeof library.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(library)
    .set(data)
    .where(and(eq(library.id, id), eq(library.userId, userId)));
}

export async function deleteLibraryItem(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(library)
    .where(and(eq(library.id, id), eq(library.userId, userId)));
}

export async function getLibraryStats(userId: number) {
  const db = await getDb();
  if (!db) return { totalItems: 0, totalSize: 0, byType: {} };

  const items = await db
    .select()
    .from(library)
    .where(eq(library.userId, userId));

  const totalSize = items.reduce((sum, item) => sum + (item.fileSize || 0), 0);
  const byType: Record<string, number> = {};

  items.forEach((item) => {
    byType[item.type] = (byType[item.type] || 0) + 1;
  });

  return {
    totalItems: items.length,
    totalSize,
    byType,
  };
}

// ============ PLAYLISTS ============

export async function createPlaylist(data: typeof playlists.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(playlists).values(data);
  return result[0].insertId;
}

export async function getUserPlaylists(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(playlists)
    .where(eq(playlists.userId, userId))
    .orderBy(desc(playlists.createdAt));
}

export async function getPlaylistById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(playlists)
    .where(and(eq(playlists.id, id), eq(playlists.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updatePlaylist(id: number, userId: number, data: Partial<typeof playlists.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(playlists)
    .set(data)
    .where(and(eq(playlists.id, id), eq(playlists.userId, userId)));
}

export async function deletePlaylist(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(playlists)
    .where(and(eq(playlists.id, id), eq(playlists.userId, userId)));

  // Also delete playlist items
  await db.delete(playlistItems).where(eq(playlistItems.playlistId, id));
}

// ============ PLAYLIST ITEMS ============

export async function addToPlaylist(playlistId: number, libraryId: number, position: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(playlistItems).values({
    playlistId,
    libraryId,
    position,
  });
  return result[0].insertId;
}

export async function getPlaylistItems(playlistId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];

  // Verify playlist belongs to user
  const playlist = await getPlaylistById(playlistId, userId);
  if (!playlist) return [];

  return db
    .select()
    .from(playlistItems)
    .where(eq(playlistItems.playlistId, playlistId))
    .orderBy(asc(playlistItems.position));
}

export async function removeFromPlaylist(playlistItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(playlistItems).where(eq(playlistItems.id, playlistItemId));
}

export async function reorderPlaylistItems(playlistId: number, items: Array<{ id: number; position: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const item of items) {
    await db
      .update(playlistItems)
      .set({ position: item.position })
      .where(eq(playlistItems.id, item.id));
  }
}

// ============ CONVERSION TASKS ============

export async function createConversionTask(data: typeof conversionTasks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(conversionTasks).values(data);
  return result[0].insertId;
}

export async function getUserConversionTasks(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(conversionTasks)
    .where(eq(conversionTasks.userId, userId))
    .orderBy(desc(conversionTasks.createdAt));
}

export async function getConversionTaskById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(conversionTasks)
    .where(and(eq(conversionTasks.id, id), eq(conversionTasks.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateConversionTask(id: number, userId: number, data: Partial<typeof conversionTasks.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(conversionTasks)
    .set(data)
    .where(and(eq(conversionTasks.id, id), eq(conversionTasks.userId, userId)));
}

export async function deleteConversionTask(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(conversionTasks)
    .where(and(eq(conversionTasks.id, id), eq(conversionTasks.userId, userId)));
}

// ============ USER SETTINGS ============

export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (result.length > 0) {
    return result[0];
  }

  // Create default settings if not exists
  await db.insert(userSettings).values({
    userId,
  });

  return db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1)
    .then((r) => (r.length > 0 ? r[0] : undefined));
}

export async function updateUserSettings(userId: number, data: Partial<typeof userSettings.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(userSettings)
    .set(data)
    .where(eq(userSettings.userId, userId));
}
