const mysql2 = require("mysql2/promise");
const dotenv = require("dotenv");
const fs = require('fs');
dotenv.config();

let database;

const connectDB = async () => {
  const required = ["DB_HOST", "DB_USER", "DB_NAME"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing database configuration: ${missing.join(", ")}`);
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters",
    );
  }
  database = mysql2.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4",
    ssl: {
      ca: fs.readFileSync(process.env.DB_CA_CERT, "utf8"),
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
  });
  await database.query("SELECT 1");
  console.log(`Connected to MySQL database ${process.env.DB_NAME}`);
};

const getDB = () => database;

module.exports = { connectDB, getDB };
