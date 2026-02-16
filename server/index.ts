import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "BOND";
const ADMIN_TOKEN = "garhbeta-admin-token";

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite Database
const dbPath = path.join(__dirname, "../data/bookings.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection error:", err);
  } else {
    console.log("Connected to SQLite database");
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hotelId INTEGER NOT NULL,
      hotelName TEXT NOT NULL,
      guestName TEXT NOT NULL,
      phone TEXT NOT NULL,
      checkIn TEXT NOT NULL,
      checkOut TEXT NOT NULL,
      guests INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS buses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      busName TEXT NOT NULL,
      fromLocation TEXT NOT NULL,
      toLocation TEXT NOT NULL,
      startTime TEXT NOT NULL,
      contactNumber TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// API Routes

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (token !== ADMIN_TOKEN) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
}

app.post("/api/admin/login", (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  res.json({ token: ADMIN_TOKEN });
});

app.get("/api/buses", (req: Request, res: Response) => {
  db.all("SELECT * FROM buses ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post("/api/buses", requireAdminAuth, (req: Request, res: Response) => {
  const { busName, fromLocation, toLocation, startTime, contactNumber } = req.body;

  if (!busName || !fromLocation || !toLocation || !startTime || !contactNumber) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.run(
    `INSERT INTO buses (busName, fromLocation, toLocation, startTime, contactNumber)
     VALUES (?, ?, ?, ?, ?)`,
    [busName, fromLocation, toLocation, startTime, contactNumber],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Bus added successfully" });
      }
    },
  );
});

app.delete("/api/buses/:id", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;

  db.run("DELETE FROM buses WHERE id = ?", [id], (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true, message: "Bus deleted successfully" });
    }
  });
});

// GET all bookings
app.get("/api/bookings", (req: Request, res: Response) => {
  db.all("SELECT * FROM bookings ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

// POST a new booking
app.post("/api/bookings", (req: Request, res: Response) => {
  const { hotelId, hotelName, guestName, phone, checkIn, checkOut, guests } = req.body;

  if (!hotelId || !hotelName || !guestName || !phone || !checkIn || !checkOut || !guests) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.run(
    `INSERT INTO bookings (hotelId, hotelName, guestName, phone, checkIn, checkOut, guests) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [hotelId, hotelName, guestName, phone, checkIn, checkOut, guests],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Booking created successfully" });
      }
    }
  );
});

// DELETE a booking
app.delete("/api/bookings/:id", (req: Request, res: Response) => {
  const { id } = req.params;

  db.run("DELETE FROM bookings WHERE id = ?", [id], (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true, message: "Booking deleted successfully" });
    }
  });
});

// DELETE all bookings
app.delete("/api/bookings", (req: Request, res: Response) => {
  db.run("DELETE FROM bookings", (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true, message: "All bookings cleared" });
    }
  });
});

// Health check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "Server is running" });
});

// Error handling
app.use((err: any, req: Request, res: Response) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
