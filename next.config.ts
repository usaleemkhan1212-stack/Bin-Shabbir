import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Every photograph is pre-sized by the `brand:*` scripts into AVIF, WebP
    // and JPEG, and served as-is with <picture>. Next's optimiser is not used.
    unoptimized: true,
  },
};

export default nextConfig;
