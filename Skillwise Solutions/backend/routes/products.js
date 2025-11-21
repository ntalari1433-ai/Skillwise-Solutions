import express from "express";
import multer from "multer";
import csvParser from "csv-parser";
import fs from "fs";
import ObjectsToCsv from "objects-to-csv";

export default function productRoutes(db) {
  const router = express.Router();
  const upload = multer({ dest: "uploads/" });

  // -----------------------------
  // GET /products
  // -----------------------------
  router.get("/", async (req, res) => {
    const products = await db.all(`SELECT * FROM products`);
    res.json(products);
  });

  // -----------------------------
  // GET /products/search?name=x
  // -----------------------------
  router.get("/search", async (req, res) => {
    const q = req.query.name || "";
    const rows = await db.all(
      `SELECT * FROM products WHERE LOWER(name) LIKE ?`,
      [`%${q.toLowerCase()}%`]
    );
    res.json(rows);
  });

  // -----------------------------
  // CSV EXPORT
  // -----------------------------
  router.get("/export", async (req, res) => {
    const rows = await db.all(`SELECT * FROM products`);
    const csv = new ObjectsToCsv(rows);
    const filePath = "exports/products.csv";

    await csv.toDisk(filePath);

    res.download(filePath, "products_export.csv");
  });

  // -----------------------------
  // CSV IMPORT
  // -----------------------------
  router.post("/import", upload.single("file"), async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "CSV file required" });

    const results = [];
    fs.createReadStream(file.path)
      .pipe(csvParser())
      .on("data", (row) => results.push(row))
      .on("end", async () => {
        let added = 0;
        let skipped = 0;
        let duplicates = [];

        for (const r of results) {
          const existing = await db.get(
            `SELECT * FROM products WHERE LOWER(name)=?`,
            [r.name.toLowerCase()]
          );

          if (existing) {
            skipped++;
            duplicates.push({ name: r.name, existingId: existing.id });
            continue;
          }

          await db.run(
            `INSERT INTO products (name,unit,category,brand,stock,status,image)
             VALUES (?,?,?,?,?,?,?)`,
            [
              r.name,
              r.unit,
              r.category,
              r.brand,
              Number(r.stock || 0),
              r.status,
              r.image
            ]
          );
          added++;
        }

        res.json({ added, skipped, duplicates });
      });
  });

  // -----------------------------
  // PUT /products/:id (with history)
  // -----------------------------
  router.put("/:id", async (req, res) => {
    const id = req.params.id;
    const { name, unit, category, brand, stock, status } = req.body;

    // Validate unique name
    const conflict = await db.get(
      `SELECT * FROM products WHERE LOWER(name)=? AND id != ?`,
      [name.toLowerCase(), id]
    );
    if (conflict) return res.status(400).json({ error: "Name already exists" });

    const product = await db.get(`SELECT * FROM products WHERE id=?`, [id]);
    if (!product) return res.status(404).json({ error: "Not found" });

    const oldStock = product.stock;
    const newStock = Number(stock);

    await db.run(
      `UPDATE products SET name=?,unit=?,category=?,brand=?,stock=?,status=? WHERE id=?`,
      [name, unit, category, brand, newStock, status, id]
    );

    // Insert log
    if (oldStock !== newStock) {
      await db.run(
        `INSERT INTO inventory_logs (productId, oldStock, newStock, changedBy)
         VALUES (?,?,?,?)`,
        [id, oldStock, newStock, "admin"]
      );
    }

    const updated = await db.get(`SELECT * FROM products WHERE id=?`, [id]);
    res.json(updated);
  });

  // -----------------------------
  // GET /products/:id/history
  // -----------------------------
  router.get("/:id/history", async (req, res) => {
    const id = req.params.id;
    const logs = await db.all(
      `SELECT * FROM inventory_logs WHERE productId=? ORDER BY timestamp DESC`,
      [id]
    );
    res.json(logs);
  });

  return router;
}
