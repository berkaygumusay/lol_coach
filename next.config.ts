import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ddragon.leagueoflegends.com" },
      { protocol: "https", hostname: "raw.communitydragon.org", pathname: "/latest/game/assets/**" },
      { protocol: "https", hostname: "raw.communitydragon.org", pathname: "/11.19/game/assets/**" },
    ],
  },
};

export default nextConfig;
