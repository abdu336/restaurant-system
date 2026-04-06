import express from "express";
import bodyParser from "body-parser";
import path from "path";
import sqlite3 from "sqlite3";

const app = express();

// Render ላይ እንዲሰራ የፖርት አወቃቀሩን ቀይረነዋል
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static("public"));

// 1. የዳታቤዝ ግንኙነት (Database setup)
const db = new sqlite3.Database("orders.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number TEXT,
      items TEXT,
      total REAL, 
      status TEXT DEFAULT 'Pending',
      payment_status TEXT DEFAULT 'UNPAID',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// 2. ትዕዛዝ መቀበያ (Receive order)
app.post("/order", (req, res) => {
  const { table, items, total } = req.body;
  const itemsText = JSON.stringify(items);

  db.run(
    "INSERT INTO orders (table_number, items, total, status, payment_status) VALUES (?, ?, ?, ?, ?)",
    [table, itemsText, total, "Pending", "UNPAID"],
    function (err) {
      if (err) {
        console.error("Database Insert Error:", err.message);
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Order saved successfully!", id: this.lastID });
    }
  );
});

// 3. ሁሉንም ትዕዛዞች ማሳያ (Get all orders)
app.get("/orders", (req, res) => {
  db.all("SELECT * FROM orders ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: err.message });
    }
    
    const formatted = rows.map(order => ({
      id: order.id,
      table: order.table_number,
      items: JSON.parse(order.items),
      total: order.total || 0,
      status: order.status,
      payment_status: order.payment_status,
      created_at: order.created_at
    }));
    res.json(formatted);
  });
});

// 4. የትዕዛዝ ሁኔታን መቀየሪያ (Update order status)
app.post("/update-status", (req, res) => {
  const { id, status } = req.body;
  db.run(
    "UPDATE orders SET status = ? WHERE id = ?",
    [status, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Status updated" });
    }
  );
});

// 5. የአንድን ጠረጴዛ ጠቅላላ ሂሳብ ሰብስቦ ማውጫ (Combined Bill API)
app.get("/table-bill/:table", (req, res) => {
  const table = req.params.table;

  db.all(
    "SELECT * FROM orders WHERE table_number = ?",
    [table],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      let grandTotal = 0;
      let allItems = [];

      rows.forEach(order => {
        const items = JSON.parse(order.items);
        items.forEach(item => {
          allItems.push(item);
        });
        grandTotal += order.total;
      });

      res.json({
        table: table,
        items: allItems,
        total: grandTotal
      });
    }
  );
});

// 6. ክፍያ መፈጸሚያ (Payment API)
app.post("/pay", (req, res) => {
  const { table } = req.body;

  db.run(
    "UPDATE orders SET payment_status = 'PAID' WHERE table_number = ?",
    [table],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Payment Successful ✅" });
    }
  );
});

// 7. ሰርቨሩን ማስነሻ (Server Listener)
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Error: Port ${PORT} is already in use.`);
  } else {
    console.error("❌ Server Error:", err);
  }
});