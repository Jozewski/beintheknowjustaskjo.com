import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
        pathname: '/**',
      },
    ],
  },
  // Vercel Cron Jobs for content freshness
  // vercel.json handles the schedule; this keeps build clean
  serverExternalPackages: ['mongoose'],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
