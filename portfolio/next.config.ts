import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  // Dev only: without this the page never starts on 127.0.0.1 or from a phone
  // on the same Wi-Fi.
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*", "172.*.*.*"],
  // This app lives in a subfolder of another repo, so pin the root.
  turbopack: { root: path.resolve(__dirname) },
};

export default config;
