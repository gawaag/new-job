import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { unoptimized: true },
  trailingSlash: true,
  serverExternalPackages: ["pdfkit", "pdfjs-dist", "unpdf", "playwright", "mammoth", "@huggingface/transformers"],
  turbopack: {
    root: __dirname,
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
      sharp: false,
      "onnxruntime-node": false,
    };
    return config;
  },
};

export default nextConfig;
