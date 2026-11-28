import app from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";

const server = app.listen(env.port, () =>
  console.log(`API running on http://localhost:${env.port}/api`)
);

const shutdown = () =>
server.close(() => pool.end().then(() => process.exit(0)));
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

import axios from "axios";

const startKeepAlive = () => {
  const HEALTH_URL =
    "https://smartersoln-backend.onrender.com/api/health";

  setInterval(async () => {
    try {
      const response = await axios.get(HEALTH_URL);

      console.log("Keep-alive ping successful:", response.data);
    } catch (error) {
      console.error("Keep-alive ping failed:", error.message);
    }
  }, 5 * 60 * 1000);
};

if (process.env.NODE_ENV === "production") {
  startKeepAlive();
}