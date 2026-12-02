import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Load .env from the current working directory first, then fall back to the
// server package root. This keeps `npm run dev`, `npm start`, and starting the
// compiled server from a different directory all working the same way.
dotenv.config();

// dotenv never overrides variables that are already set, so real environment
// variables (Render, Docker, CI) still win over the local .env file.
const configDir = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(configDir, "../..");
dotenv.config({ path: path.join(serverRoot, ".env") });

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "development-only-secret",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash-lite"
};
