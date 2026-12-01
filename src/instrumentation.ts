export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { seedDefaultAdmin } = await import("./lib/seed");
      await seedDefaultAdmin();
    } catch {
      return;
    }
  }
}
