import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves static files only; the workflow sets the repo subpath.
  output: "export",
  // Export each page as folder/index.html so both /page and /page/ open it.
  trailingSlash: true,
  basePath: process.env.PAGES_BASE_PATH ?? "",
  images: { unoptimized: true },
};

export default nextConfig;
