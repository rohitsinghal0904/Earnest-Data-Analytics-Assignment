import "reflect-metadata";
import dotenv from "dotenv";

dotenv.config();

import { loadEnv } from "./config/env";
import { createAppDataSource } from "./data-source";
import { createApp } from "./app";

async function main() {
  const env = loadEnv();
  const ds = createAppDataSource(env);
  await ds.initialize();
  const app = createApp(env, ds);
  app.listen(env.PORT, () => {
    console.log(`Task API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
