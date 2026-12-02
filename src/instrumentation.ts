/**
 * Warm the MongoDB connection when the server boots. Without this the first
 * request after starting the app pays the full cold-connect cost (several
 * seconds on a remote database), which made the first sign-in feel stuck.
 */
export async function register() {
  // Keep the imports inside this Node-only branch so the edge bundle (where
  // native modules like bcrypt/mongoose are unavailable) can tree-shake them.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.NEXT_PHASE === "phase-production-build") return;

    try {
      const { default: ConnectDbAsync } = await import("./lib/DbConnection");
      await ConnectDbAsync();
    } catch (error) {
      console.error("[instrumentation] MongoDB warm-up failed:", error);
    }

    // Keep the existing startup behaviour of making sure a default admin exists.
    try {
      const { seedDefaultAdmin } = await import("../seed");
      await seedDefaultAdmin();
    } catch (error) {
      console.error("[instrumentation] Default admin seed failed:", error);
    }
  }
}
