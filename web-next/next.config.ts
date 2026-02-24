import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/parent/applications/[applicationId]/pdf": ["./public/fonts/**"],
  },
};

export default nextConfig;
