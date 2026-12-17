import type { NextConfig } from "next";

// GitHub Pages serves the site from /lovetochasegolf. The deploy workflow sets
// PAGES_BASE_PATH; locally it is empty so `npm run dev` works at http://localhost:3000.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export", // static HTML in ./out, which is what GitHub Pages can host
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
