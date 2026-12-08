import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image Docker autonome pour le VPS (ADR 004).
  output: "standalone",
  allowedDevOrigins: ["127.0.0.1"],
  // AGENTS.md appartient à la méthode zero-to-prod : Next.js n'y écrit pas.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
