const mysql = require("mysql2/promise");

// Create MySQL connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME, // MUST match phpMyAdmin DB name
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// 🔥 Force a connection test at startup
(async () => {
  try {
    const connection = await db.getConnection();
    console.log("✅ MYSQL CONNECTED SUCCESSFULLY");
    connection.release();
  } catch (error) {
    console.error("❌ MYSQL CONNECTION FAILED");
    console.error(error.message);
  }
})();

module.exports = db;
