import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

// ============ VALIDATION SCHEMAS ============

const downloadSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1).max(255),
  platform: z.string().min(1).max(50),
  format: z.string().min(1).max(20),
  quality: z.string().max(50).optional(),
});

const libraryFilterSchema = z.object({
  type: z.enum(["video", "audio", "podcast", "image"]).optional(),
  source: z.string().optional(),
});

const playlistSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
});

const conversionSchema = z.object({
  libraryId: z.number(),
  conversionType: z.string().min(1),
  outputFormat: z.string().min(1).max(20),
  options: z.record(z.string(), z.any()).optional(),
});

// ============ APP ROUTER ============

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ DOWNLOADS ============
  downloads: router({
    // List all downloads for user
    list: protectedProcedure
      .input(
        z.object({
          status: z.string().optional(),
        })
      )
      .query(({ ctx, input }) => {
        return db.getUserDownloads(ctx.user.id, input.status);
      }),

    // Get active downloads
    active: protectedProcedure.query(({ ctx }) => {
      return db.getActiveDownloads(ctx.user.id);
    }),

    // Get download details
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => {
        return db.getDownloadById(input.id, ctx.user.id);
      }),

    // Create new download
    create: protectedProcedure
      .input(downloadSchema)
      .mutation(({ ctx, input }) => {
        return db.createDownload({
          userId: ctx.user.id,
          url: input.url,
          title: input.title,
          platform: input.platform,
          format: input.format,
          quality: input.quality,
          status: "pending",
        });
      }),

    // Update download (progress, status, etc.)
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "downloading", "completed", "failed", "paused"]).optional(),
          progress: z.number().optional(),
          speed: z.number().optional(),
          eta: z.number().optional(),
          errorMessage: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateDownload(id, ctx.user.id, data as any);
      }),

    // Pause download
    pause: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.updateDownload(input.id, ctx.user.id, { status: "paused" });
      }),

    // Resume download
    resume: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.updateDownload(input.id, ctx.user.id, { status: "downloading" });
      }),

    // Cancel download
    cancel: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.deleteDownload(input.id, ctx.user.id);
      }),
  }),

  // ============ LIBRARY ============
  library: router({
    // List library items
    list: protectedProcedure
      .input(libraryFilterSchema)
      .query(({ ctx, input }) => {
        return db.getUserLibrary(ctx.user.id, input.type, input.source);
      }),

    // Search library
    search: protectedProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(({ ctx, input }) => {
        return db.searchLibrary(ctx.user.id, input.query);
      }),

    // Get library item details
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => {
        return db.getLibraryItemById(input.id, ctx.user.id);
      }),

    // Get library statistics
    stats: protectedProcedure.query(({ ctx }) => {
      return db.getLibraryStats(ctx.user.id);
    }),

    // Update library item
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          artist: z.string().optional(),
          album: z.string().optional(),
          genre: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateLibraryItem(id, ctx.user.id, data);
      }),

    // Delete library item
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.deleteLibraryItem(input.id, ctx.user.id);
      }),
  }),

  // ============ PLAYLISTS ============
  playlists: router({
    // List all playlists
    list: protectedProcedure.query(({ ctx }) => {
      return db.getUserPlaylists(ctx.user.id);
    }),

    // Get playlist details
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => {
        return db.getPlaylistById(input.id, ctx.user.id);
      }),

    // Create playlist
    create: protectedProcedure
      .input(playlistSchema)
      .mutation(({ ctx, input }) => {
        return db.createPlaylist({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
        });
      }),

    // Update playlist
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updatePlaylist(id, ctx.user.id, data);
      }),

    // Delete playlist
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.deletePlaylist(input.id, ctx.user.id);
      }),

    // Get playlist items
    items: protectedProcedure
      .input(z.object({ playlistId: z.number() }))
      .query(({ ctx, input }) => {
        return db.getPlaylistItems(input.playlistId, ctx.user.id);
      }),

    // Add item to playlist
    addItem: protectedProcedure
      .input(
        z.object({
          playlistId: z.number(),
          libraryId: z.number(),
          position: z.number().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.addToPlaylist(
          input.playlistId,
          input.libraryId,
          input.position || 0
        );
      }),

    // Remove item from playlist
    removeItem: protectedProcedure
      .input(z.object({ playlistItemId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.removeFromPlaylist(input.playlistItemId);
      }),

    // Reorder playlist items
    reorder: protectedProcedure
      .input(
        z.object({
          playlistId: z.number(),
          items: z.array(
            z.object({
              id: z.number(),
              position: z.number(),
            })
          ),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.reorderPlaylistItems(input.playlistId, input.items);
      }),
  }),

  // ============ CONVERSION TASKS ============
  conversions: router({
    // List all conversion tasks
    list: protectedProcedure.query(({ ctx }) => {
      return db.getUserConversionTasks(ctx.user.id);
    }),

    // Get conversion task details
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => {
        return db.getConversionTaskById(input.id, ctx.user.id);
      }),

    // Create conversion task
    create: protectedProcedure
      .input(conversionSchema)
      .mutation(({ ctx, input }) => {
        // Get library item to get input format
        return db.getLibraryItemById(input.libraryId, ctx.user.id).then((item) => {
          if (!item) throw new Error("Library item not found");

          return db.createConversionTask({
            userId: ctx.user.id,
            libraryId: input.libraryId,
            inputFormat: item.format,
            outputFormat: input.outputFormat,
            conversionType: input.conversionType,
            options: input.options,
            status: "pending",
          });
        });
      }),

    // Update conversion task
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "processing", "completed", "failed"]).optional(),
          progress: z.number().optional(),
          errorMessage: z.string().optional(),
          outputFilePath: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const { id, ...data } = input;
        return db.updateConversionTask(id, ctx.user.id, data as any);
      }),

    // Delete conversion task
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.deleteConversionTask(input.id, ctx.user.id);
      }),
  }),

  // ============ USER SETTINGS ============
  settings: router({
    // Get user settings
    get: protectedProcedure.query(({ ctx }) => {
      return db.getUserSettings(ctx.user.id);
    }),

    // Update user settings
    update: protectedProcedure
      .input(
        z.object({
          defaultFormat: z.string().optional(),
          defaultQuality: z.string().optional(),
          maxSimultaneousDownloads: z.number().optional(),
          bandwidthLimit: z.number().optional(),
          autoRetry: z.boolean().optional(),
          retryCount: z.number().optional(),
          theme: z.enum(["light", "dark", "auto"]).optional(),
          language: z.string().optional(),
          notificationsEnabled: z.boolean().optional(),
          parentalControlsEnabled: z.boolean().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.updateUserSettings(ctx.user.id, input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
