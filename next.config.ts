import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  // Ship the Drizzle migration files with every serverless function so the
  // runtime migrator can find them on Vercel (they are read via fs, which
  // file tracing would otherwise miss).
  outputFileTracingIncludes: { "/*": ["./drizzle/**/*"] },
};

export default nextConfig;
