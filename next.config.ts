import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Backgrounds and tabloid plates are pre sized and served as static files,
    // so the optimizer would only add cost and cold start latency.
    unoptimized: true,
  },
};

export default nextConfig;
