import app from "./app.js";
import { env } from "./config/env.js";

if (!env.databaseUrl) {
  console.error("[env] DATABASE_URL is not set. Database requests will fail.");
}

if (!env.geminiApiKey) {
  console.warn(
    "[env] GEMINI_API_KEY is not set. Resume analysis and interview question endpoints will return 500 until it is configured."
  );
}

app.listen(env.port, () => {
  console.log(`API server running on port ${env.port}`);
});
