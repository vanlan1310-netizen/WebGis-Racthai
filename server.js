require("dotenv").config();
const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();
app.use(express.json());

// Serve frontend
app.use("/webgis-racthai",express.static(path.join(__dirname, "public")));

// API: lấy danh sách điểm
app.get("/api/points", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, code, name, address, collect_time, lat, lng, note, updated_at
       FROM collection_points
       ORDER BY id ASC`
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("DB/API error:", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
});

// API: lấy chi tiết 1 điểm
app.get("/api/points/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await db.query(
      `SELECT id, code, name, address, collect_time, lat, lng, note, updated_at
       FROM collection_points
       WHERE id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({ ok: true, data: rows[0] });
  } catch (err) {
    console.error("DB/API error:", err);
    res.status(500).json({ ok: false, error: String(err.message || err) });
  }
});

app.get("/health", (req, res) => res.send("OK"));

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Server running: http://localhost:${port}/webgis-racthai`));