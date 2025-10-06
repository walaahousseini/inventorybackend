const express = require("express");
const cors = require("cors");
const pool = require("./db"); 
const multer = require("multer"); 
const path = require("path");
const fs = require("fs");

const app = express(); 


app.use(cors());
app.use(express.json());


const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });


app.post("/api/items", upload.single("productImage"), async (req, res) => {
  const { name, category, quantity, reorderThreshold, supplier, lastRestocked } = req.body;
  const productImage = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const [result] = await pool.query(
      `INSERT INTO items
       (item_name, category, quantity, reorder_threshold, supplier, last_restocked_date, product_image)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, category, quantity || 0, reorderThreshold || 0, supplier, lastRestocked || null, productImage]
    );
    res.json({ id: result.insertId, message: "Item added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database insert error" });
  }
});


app.get("/api/suppliers", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM suppliers");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch suppliers" });
  }
});


app.post("/api/suppliers", async (req, res) => {
  const { name, email, phone } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO suppliers (name, email, phone) VALUES (?, ?, ?)",
      [name, email || null, phone || null]
    );
    res.json({ id: result.insertId, name, email, phone });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add supplier" });
  }
});
app.get("/api/categories", async (req, res) => {
  try {
    const result = await pool.request().query("SELECT name FROM Categories");
    const categories = result.recordset.map(row => row.name);
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching categories");
  }
});


// إضافة فئة جديدة
app.post("/api/categories", async (req, res) => {
  const { name } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO categories (name) VALUES (?)",
      [name]
    );
    res.json({ id: result.insertId, name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add category" });
  }
});

// تعديل فئة
app.put("/api/categories/:id", async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  try {
    await pool.query("UPDATE categories SET name = ? WHERE id = ?", [name, id]);
    res.json({ id, name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update category" });
  }
});

// حذف فئة
app.delete("/api/categories/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM categories WHERE id = ?", [id]);
    res.json({ message: "Category deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete category" });
  }
});


const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
