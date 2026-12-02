import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native/server-only packages must not be bundled, especially from
  // instrumentation which Next also compiles for the edge runtime.
  serverExternalPackages: ["bcrypt", "mongoose"],
  experimental: {
    optimizeCss: false,
    useLightningcss: false
  }
};

export default nextConfig;
