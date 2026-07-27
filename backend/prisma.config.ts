import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { defineConfig } from "prisma/config";

const envPath = path.resolve(process.cwd(), ".env");
let localDbUrl = "";
if (fs.existsSync(envPath)) {
  const envConfig = dotenv.parse(fs.readFileSync(envPath));
  localDbUrl = envConfig.DATABASE_URL;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: localDbUrl || "mysql://root@127.0.0.1:3306/compssa_kstu_db",
  },
});
