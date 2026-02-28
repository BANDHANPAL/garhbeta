from __future__ import annotations

import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "garhbeta.db"


def get_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database() -> None:
    conn = get_connection()
    try:
        conn.executescript(
            """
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
            );

            CREATE TABLE IF NOT EXISTS buses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                busName TEXT NOT NULL,
                fromLocation TEXT NOT NULL,
                toLocation TEXT NOT NULL,
                startTime TEXT NOT NULL,
                contactNumber TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS trains (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                trainName TEXT NOT NULL,
                fromLocation TEXT NOT NULL,
                toLocation TEXT NOT NULL,
                startTime TEXT NOT NULL,
                contactNumber TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );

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
            );

            CREATE TABLE IF NOT EXISTS restaurants (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                address TEXT NOT NULL,
                phone TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS restaurant_menu_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                restaurantId INTEGER NOT NULL,
                itemName TEXT NOT NULL,
                price INTEGER NOT NULL,
                category TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS food_sessions (
                token TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            """
        )

        # Backward-compatible migration behavior similar to Node implementation.
        migrations = [
            "ALTER TABLE food_orders ADD COLUMN restaurantId INTEGER",
            "ALTER TABLE food_orders ADD COLUMN restaurantName TEXT",
            "ALTER TABLE food_orders ADD COLUMN customerEmail TEXT",
        ]
        for statement in migrations:
            try:
                conn.execute(statement)
            except sqlite3.OperationalError:
                pass

        conn.commit()
    finally:
        conn.close()
