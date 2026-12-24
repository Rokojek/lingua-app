import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// The published app lives in a folder: https://<user>.github.io/lingua-app/
const basePath = process.env.NODE_ENV === "production" ? "/lingua-app" : "";

const nextConfig: NextConfig = {
  // Plain files without a server, so GitHub Pages can host the app for free.
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true, // every page is a folder with index.html
  experimental: { globalNotFound: true }, // there is no single root layout
  // On phones every corner of the screen is taken. Errors still show up.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
