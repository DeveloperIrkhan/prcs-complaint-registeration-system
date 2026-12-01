import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

async function main() {
  const { default: mongoose } = await import("mongoose");
  const { seedDefaultAdmin } = await import("../src/lib/seed");

  try {
    const result = await seedDefaultAdmin();

    console.log(
      result.created
        ? `Default admin created: ${result.email}`
        : `Default admin already exists: ${result.email}`
    );

    if (result.created) {
      console.log("The admin must change the password after the first sign-in.");
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(
    "Seeding failed:",
    error instanceof Error ? error.message : error
  );
  process.exitCode = 1;
});
