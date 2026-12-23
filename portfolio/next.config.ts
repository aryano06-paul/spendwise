import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // This app lives in a subfolder of another repo, so pin the root.
  turbopack: { root: path.resolve(__dirname) },
};

export default config;
