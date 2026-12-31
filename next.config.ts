import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      // old photo URL → descriptive filename used for Google Images / structured data
      { source: "/olivier.jpg", destination: "/olivier-lehner.jpg", permanent: true },
    ];
  },
};

export default nextConfig;
