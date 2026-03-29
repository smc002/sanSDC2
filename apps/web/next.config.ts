import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sdc/shared", "@sdc/content", "@sdc/ui"]
};

export default nextConfig;
