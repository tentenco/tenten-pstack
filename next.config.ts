import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/pstack",
  trailingSlash: false,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
