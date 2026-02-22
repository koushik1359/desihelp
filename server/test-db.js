require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
    console.log("🔍 Testing Database Connection...");
    console.log("failed DB Config:", {
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        database: process.env.DB_NAME,
    });

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || "localhost",
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "",
            database: process.env.DB_NAME
        });
        console.log("✅ SUCCESS! Connected to database:", process.env.DB_NAME);
        await connection.end();
    } catch (error) {
        console.error("❌ FAILED:", error.message);
        if (error.code === 'ER_BAD_DB_ERROR') {
            console.error("💡 HINT: The database '" + process.env.DB_NAME + "' does not exist. Please create it in phpMyAdmin.");
        }
    }
})();
