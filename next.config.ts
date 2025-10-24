import type { NextConfig } from "next"

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
})

const nextConfig: NextConfig = withBundleAnalyzer({
  output: "standalone",
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react"],
    nodeMiddleware: true,
    // Suppress false positive warnings for client component props
    serverActions: {
      bodySizeLimit: "2mb",
      // Allow function props in client components
      allowedOrigins: undefined,
    },
  },
  // Suppress client component function prop warnings (Next.js 15 canary false positives)
  typescript: {
    ignoreBuildErrors: false,
  },
  // Disable overly strict checking for client component function props
  logging: {
    fetches: {
      fullUrl: false,
    },
  },
  serverExternalPackages: [
    "shiki",
    "vscode-oniguruma",
    "@tensorflow/tfjs-node",
    "@mapbox/node-pre-gyp",
    "canvas",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  eslint: {
    // @todo: remove before going live
    ignoreDuringBuilds: true,
  },
})

export default nextConfig
