import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keeps Next from picking up a lockfile in a parent folder.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
