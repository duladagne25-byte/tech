const express = require("express");
const mysql = require("mysql2");
const multer = require("multer");
const nodemailer = require("nodemailer");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// MySQL Database Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",        // Change to your MySQL username
  password: "",        // Change to your MySQL password
  database: "dilan_tech_db"
});

db.connect(err => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Connected to MySQL (dilan_tech_db)");
  }
});

// File Upload Configuration (Saves files into public/uploads)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// Email Transporter (Configure with your company Gmail / SMTP)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "yourcompany@gmail.com",      // Replace with your Gmail
    pass: "your-app-password"           // Replace with Gmail App Password
  }
});

// ================= API ROUTES =================

// 1. Admin Login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  db.query(
    "SELECT id, username, role FROM admins WHERE username = ? AND password = ?",
    [username, password],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(401).json({ error: "Invalid credentials" });
      res.json({ success: true, admin: results[0] });
    }
  );
});

// 2. Manage Admins (Add or Update Admin)
app.get("/api/admins", (req, res) => {
  db.query("SELECT id, username, role, created_at FROM admins", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/admins", (req, res) => {
  const { username, password, role } = req.body;
  const sql = `
    INSERT INTO admins (username, password, role) VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role)
  `;
  db.query(sql, [username, password, role], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// 3. Company Workflow Materials & File Uploads
app.get("/api/workflows", (req, res) => {
  db.query("SELECT * FROM workflows ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/workflows", upload.single("file"), (req, res) => {
  const { title, department, notes } = req.body;
  const filePath = req.file ? `/uploads/${req.file.filename}` : null;
  db.query(
    "INSERT INTO workflows (title, department, notes, file_path) VALUES (?, ?, ?, ?)",
    [title, department, notes, filePath],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, filePath });
    }
  );
});

// 4. Gallery Management
app.get("/api/gallery", (req, res) => {
  db.query("SELECT * FROM gallery ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/gallery", upload.single("image"), (req, res) => {
  const { title, category, imageUrl } = req.body;
  const finalImage = req.file ? `/uploads/${req.file.filename}` : imageUrl;
  db.query(
    "INSERT INTO gallery (title, category, image_url) VALUES (?, ?, ?)",
    [title, category, finalImage],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// 5. Contact Form & Email Notification
app.post("/api/contact", (req, res) => {
  const { name, email, subject, message } = req.body;
  db.query(
    "INSERT INTO contact_emails (name, email, subject, message) VALUES (?, ?, ?, ?)",
    [name, email, subject, message],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // Send actual email notification
      transporter.sendMail({
        from: email,
        to: "yourcompany@gmail.com",
        subject: `[Dilan Tech Inquiry] ${subject}`,
        text: `From: ${name} (${email})\n\n${message}`
      }, () => {});

      res.json({ success: true });
    }
  );
});

app.get("/api/contact", (req, res) => {
  db.query("SELECT * FROM contact_emails ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 6. Live Chat Box
app.get("/api/chats", (req, res) => {
  db.query("SELECT * FROM chat_messages ORDER BY created_at ASC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/chats", (req, res) => {
  const { sender, message } = req.body;
  db.query(
    "INSERT INTO chat_messages (sender, message) VALUES (?, ?)",
    [sender, message],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// 7. Payments
app.get("/api/payments", (req, res) => {
  db.query("SELECT * FROM payments ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/payments", (req, res) => {
  const { client_name, method, amount, reference } = req.body;
  db.query(
    "INSERT INTO payments (client_name, method, amount, reference) VALUES (?, ?, ?, ?)",
    [client_name, method, amount, reference],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// Start Server
app.listen(PORT, () => {
  console.log(`Dilan Tech Management System running at http://localhost:${PORT}`);
});