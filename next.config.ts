import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: "standalone",
  basePath: "/vtplus",
  reactStrictMode: true,
  transpilePackages: ["@heartlandone/vega-react"],
  async redirects() {
    return [
      {
        source: "/",
        destination: "/vtplus",
        permanent: false,
        basePath: false,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
