const mysql = require("mysql2/promise");


const pool = mysql.createPool({
  host: "localhost",
  user: "root",          
  password: "root",           
  database: "inventory_db", 
});


async function testConnection() {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 AS result");
    console.log("✅ DB connected, test query result:", rows[0].result);
  } catch (err) {
    console.error("❌ DB connection error:", err);
  }
}

testConnection();

module.exports = pool;
