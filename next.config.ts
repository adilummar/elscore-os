import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Only apply dev-origin rules in development
  ...(isProd ? {} : {
    allowedDevOrigins: ['127.0.0.1', '127.0.0.1:3000'],
  }),

  // Production optimizations
  compress: true,
  poweredByHeader: false,

  // Logging
  logging: {
    fetches: {
      fullUrl: !isProd,
    },
  },
};

export default nextConfig;
