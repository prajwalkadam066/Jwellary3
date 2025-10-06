import { defineConfig } from "drizzle-kit";
import dotenv from 'dotenv';
dotenv.config();

const hasMySQL = process.env.MYSQL_HOST && 
                 process.env.MYSQL_USER && 
                 process.env.MYSQL_PASSWORD && 
                 process.env.MYSQL_DATABASE;

if (!hasMySQL) {
  console.warn("⚠️ MySQL environment variables not set. Drizzle Kit commands will not work.");
  console.warn("Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE to use Drizzle Kit.");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "mysql",
  dbCredentials: {
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'jewelry_shop',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
  },
});
