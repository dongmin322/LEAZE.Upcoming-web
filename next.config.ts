import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves static files only; the workflow sets the repo subpath.
  output: "export",
  // Export each page as folder/index.html so both /page and /page/ open it.
  trailingSlash: true,
  basePath: process.env.PAGES_BASE_PATH ?? "",
  // Plain <img> tags do not get the base path, so pages prefix public files with this (see asset()).
  env: { NEXT_PUBLIC_BASE_PATH: process.env.PAGES_BASE_PATH ?? "" },
  images: { unoptimized: true },
};

export default nextConfig;
