import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // W katalogu domowym użytkownika leży niezwiązany package-lock.json —
  // bez tego Next wybiera zły katalog główny workspace'u.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
