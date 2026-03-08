/** @type {import('next').NextConfig} */
const path = require("path");
const fs = require("fs");

// Load .env.local so Edge middleware gets inlined values (Edge can't read .env at runtime)
function loadEnvLocal() {
  const candidates = [
    path.resolve(__dirname, ".env.local"),
    path.resolve(process.cwd(), ".env.local"),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, "utf8");
    // Normalize line endings (Windows CRLF) so keys/values don't get \r
    const lines = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
    break;
  }
}
loadEnvLocal();

// Read again for env block so Edge middleware definitely gets inlined values
function getEnvFromLocal(key) {
  const candidates = [
    path.resolve(__dirname, ".env.local"),
    path.resolve(process.cwd(), ".env.local"),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, "utf8");
    const lines = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const k = trimmed.slice(0, eq).trim();
      if (k !== key) continue;
      let value = trimmed.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      return value;
    }
    break;
  }
  return process.env[key];
}

const nextConfig = {
  env: {
    CLERK_SECRET_KEY: getEnvFromLocal("CLERK_SECRET_KEY") || process.env.CLERK_SECRET_KEY,
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: getEnvFromLocal("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY") || process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  },
};

module.exports = nextConfig;
