import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);
const HOST = "0.0.0.0";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

  db.run(`
    CREATE TABLE IF NOT EXISTS trains (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trainName TEXT NOT NULL,
      fromLocation TEXT NOT NULL,
      toLocation TEXT NOT NULL,
      startTime TEXT NOT NULL,
      contactNumber TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS food_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      restaurantId INTEGER,
      restaurantName TEXT,
      customerEmail TEXT,
      customerName TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      foodItem TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      acceptedAt DATETIME
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS restaurants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS restaurant_menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      restaurantId INTEGER NOT NULL,
      itemName TEXT NOT NULL,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS food_sessions (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Backward-compatible migration for existing DBs.
  db.run("ALTER TABLE food_orders ADD COLUMN restaurantId INTEGER", () => {});
  db.run("ALTER TABLE food_orders ADD COLUMN restaurantName TEXT", () => {});
  db.run("ALTER TABLE food_orders ADD COLUMN customerEmail TEXT", () => {});
}

// API Routes

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  db.get("SELECT email FROM admin_sessions WHERE token = ?", [token], (err, session: any) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (!session) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    next();
  });
}

function requireFoodSession(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  db.get("SELECT email FROM food_sessions WHERE token = ?", [token], (err, session: any) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (!session) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    (req as any).foodCustomerEmail = session.email;
    next();
  });
}

app.post("/api/admin/login", (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };
  const trimmedEmail = (email ?? "").trim().toLowerCase();

  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    res.status(400).json({ error: "Valid email is required" });
    return;
  }

  const token = randomUUID();
  db.run(
    "INSERT INTO admin_sessions (token, email) VALUES (?, ?)",
    [token, trimmedEmail],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ token, email: trimmedEmail });
      }
    },
  );
});

app.post("/api/food-auth/login", (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };
  const trimmedEmail = (email ?? "").trim().toLowerCase();

  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    res.status(400).json({ error: "Valid email is required" });
    return;
  }

  const token = randomUUID();
  db.run(
    "INSERT INTO food_sessions (token, email) VALUES (?, ?)",
    [token, trimmedEmail],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ token, email: trimmedEmail });
      }
    },
  );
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

app.get("/api/trains", (req: Request, res: Response) => {
  db.all("SELECT * FROM trains ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post("/api/trains", requireAdminAuth, (req: Request, res: Response) => {
  const { trainName, fromLocation, toLocation, startTime, contactNumber } = req.body;

  if (!trainName || !fromLocation || !toLocation || !startTime || !contactNumber) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.run(
    `INSERT INTO trains (trainName, fromLocation, toLocation, startTime, contactNumber)
     VALUES (?, ?, ?, ?, ?)`,
    [trainName, fromLocation, toLocation, startTime, contactNumber],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Train added successfully" });
      }
    },
  );
});

app.delete("/api/trains/:id", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;

  db.run("DELETE FROM trains WHERE id = ?", [id], (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true, message: "Train deleted successfully" });
    }
  });
});

app.get("/api/notifications", (req: Request, res: Response) => {
  db.all("SELECT * FROM notifications ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post("/api/notifications", requireAdminAuth, (req: Request, res: Response) => {
  const { title, message } = req.body;

  if (!title || !message) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.run(
    `INSERT INTO notifications (title, message)
     VALUES (?, ?)`,
    [title, message],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Notification published successfully" });
      }
    },
  );
});

app.get("/api/restaurants", (req: Request, res: Response) => {
  db.all("SELECT * FROM restaurants ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post("/api/restaurants", requireAdminAuth, (req: Request, res: Response) => {
  const { name, address, phone } = req.body;

  if (!name || !address || !phone) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.run(
    `INSERT INTO restaurants (name, address, phone)
     VALUES (?, ?, ?)`,
    [name, address, phone],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Restaurant added successfully" });
      }
    },
  );
});

app.delete("/api/restaurants/:id", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;

  db.run("DELETE FROM restaurant_menu_items WHERE restaurantId = ?", [id], (menuErr) => {
    if (menuErr) {
      res.status(500).json({ error: menuErr.message });
      return;
    }

    db.run("DELETE FROM restaurants WHERE id = ?", [id], (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Restaurant deleted successfully" });
      }
    });
  });
});

app.get("/api/restaurants/:id/menu", (req: Request, res: Response) => {
  const { id } = req.params;

  db.all(
    "SELECT * FROM restaurant_menu_items WHERE restaurantId = ? ORDER BY createdAt DESC",
    [id],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json(rows);
      }
    },
  );
});

app.post("/api/restaurants/:id/menu", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;
  const { itemName, price, category } = req.body;

  if (!itemName || !price || !category) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.run(
    `INSERT INTO restaurant_menu_items (restaurantId, itemName, price, category)
     VALUES (?, ?, ?, ?)`,
    [id, itemName, price, category],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Menu item added successfully" });
      }
    },
  );
});

app.delete("/api/menu-items/:id", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;

  db.run("DELETE FROM restaurant_menu_items WHERE id = ?", [id], (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true, message: "Menu item deleted successfully" });
    }
  });
});

app.post("/api/food-orders", requireFoodSession, (req: Request, res: Response) => {
  const { restaurantId, customerName, phone, address, foodItem, quantity, notes } = req.body;
  const customerEmail = (req as any).foodCustomerEmail as string;

  if (!restaurantId || !customerName || !phone || !address || !foodItem || !quantity) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  db.get("SELECT name FROM restaurants WHERE id = ?", [restaurantId], (findErr, restaurant: any) => {
    if (findErr) {
      res.status(500).json({ error: findErr.message });
      return;
    }

    if (!restaurant) {
      res.status(400).json({ error: "Invalid restaurant" });
      return;
    }

    db.run(
      `INSERT INTO food_orders (restaurantId, restaurantName, customerEmail, customerName, phone, address, foodItem, quantity, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [restaurantId, restaurant.name, customerEmail, customerName, phone, address, foodItem, quantity, notes ?? null],
      (err) => {
        if (err) {
          res.status(500).json({ error: err.message });
        } else {
          res.json({ success: true, message: "Food order placed successfully" });
        }
      },
    );
  });
});

app.get("/api/food-orders/my", requireFoodSession, (req: Request, res: Response) => {
  const customerEmail = (req as any).foodCustomerEmail as string;

  db.all(
    "SELECT * FROM food_orders WHERE customerEmail = ? ORDER BY createdAt DESC",
    [customerEmail],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json(rows);
      }
    },
  );
});

app.get("/api/food-orders", requireAdminAuth, (req: Request, res: Response) => {
  db.all("SELECT * FROM food_orders ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.patch("/api/food-orders/:id/accept", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;

  db.run(
    "UPDATE food_orders SET status = 'accepted', acceptedAt = CURRENT_TIMESTAMP WHERE id = ?",
    [id],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Food order accepted" });
      }
    },
  );
});

app.patch("/api/food-orders/:id/status", requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body as { status?: string };
  const allowed = new Set(["pending", "accepted", "rejected", "on_the_way", "delivered"]);

  if (!status || !allowed.has(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  db.run(
    "UPDATE food_orders SET status = ?, acceptedAt = CASE WHEN ? = 'accepted' THEN CURRENT_TIMESTAMP ELSE acceptedAt END WHERE id = ?",
    [status, status, id],
    (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ success: true, message: "Food order status updated" });
      }
    },
  );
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

const distPath = path.join(__dirname, "../dist");
const indexPath = path.join(distPath, "index.html");

if (fs.existsSync(indexPath)) {
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
    res.sendFile(indexPath);
  });
}

// Error handling
app.use((err: any, req: Request, res: Response) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
