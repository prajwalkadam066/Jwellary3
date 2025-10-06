// db.ts
import dotenv from "dotenv";
dotenv.config();

import * as schema from "@shared/schema";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";

// Check for MySQL environment variables
const hasMySQL = process.env.MYSQL_HOST && 
                 process.env.MYSQL_USER && 
                 process.env.MYSQL_PASSWORD && 
                 process.env.MYSQL_DATABASE;

let db: any = null;

if (hasMySQL) {
  // Create MySQL connection pool
  const poolConnection = mysql.createPool({
    host: process.env.MYSQL_HOST!,
    user: process.env.MYSQL_USER!,
    password: process.env.MYSQL_PASSWORD!,
    database: process.env.MYSQL_DATABASE!,
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  // Export Drizzle database instance
  db = drizzle(poolConnection, { schema, mode: 'default' });
  console.log("✅ MySQL database connected successfully!");
} else {
  console.log("ℹ️ MySQL not configured. Using alternative storage.");
}

export { db };
