from __future__ import annotations

import re
import uuid
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import sqlite3

from .database import get_connection, initialize_database

app = FastAPI(title="garhbeta-python", version="1.0.0")

BASE_DIR = Path(__file__).resolve().parent.parent
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")

PORT = 8000
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "BOND"
ADMIN_TOKEN = "garhbeta-admin-token"


@app.on_event("startup")
def on_startup() -> None:
    initialize_database()


def get_db():
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()


def get_bearer_token(request: Request) -> str:
    auth_header = request.headers.get("authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:]
    return ""


def require_admin_auth(request: Request) -> JSONResponse | None:
    if get_bearer_token(request) != ADMIN_TOKEN:
        return JSONResponse(status_code=401, content={"error": "Unauthorized"})
    return None


def require_food_session(request: Request, conn: sqlite3.Connection) -> tuple[JSONResponse | None, str | None]:
    token = get_bearer_token(request)
    if not token:
        return JSONResponse(status_code=401, content={"error": "Unauthorized"}), None

    try:
        row = conn.execute("SELECT email FROM food_sessions WHERE token = ?", (token,)).fetchone()
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)}), None

    if row is None:
        return JSONResponse(status_code=401, content={"error": "Unauthorized"}), None

    return None, str(row["email"])


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/bookings", response_class=HTMLResponse)
def bookings_page(request: Request):
    return templates.TemplateResponse("bookings.html", {"request": request})



@app.get("/bustimetable", response_class=HTMLResponse)
def bus_timetable_page(request: Request):
    return templates.TemplateResponse("bustimetable.html", {"request": request})


@app.get("/traintimetable", response_class=HTMLResponse)
def train_timetable_page(request: Request):
    return templates.TemplateResponse("traintimetable.html", {"request": request})


@app.get("/admin", response_class=HTMLResponse)
def admin_page(request: Request):
    return templates.TemplateResponse("admin.html", {"request": request})


@app.get("/food", response_class=HTMLResponse)
def food_page(request: Request):
    return templates.TemplateResponse("food.html", {"request": request})


@app.get("/foodadmin", response_class=HTMLResponse)
def food_admin_page(request: Request):
    return templates.TemplateResponse("foodadmin.html", {"request": request})
@app.get("/api/health")
def health():
    return {"status": "Server is running"}


@app.post("/api/admin/login")
def admin_login(payload: dict[str, Any]):
    username = payload.get("username")
    password = payload.get("password")

    if username != ADMIN_USERNAME or password != ADMIN_PASSWORD:
        return JSONResponse(status_code=401, content={"error": "Invalid username or password"})

    return {"token": ADMIN_TOKEN}


@app.post("/api/food-auth/login")
def food_auth_login(payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    email = str(payload.get("email", "")).strip().lower()

    if not email or re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email) is None:
        return JSONResponse(status_code=400, content={"error": "Valid email is required"})

    token = str(uuid.uuid4())
    try:
        conn.execute("INSERT INTO food_sessions (token, email) VALUES (?, ?)", (token, email))
        conn.commit()
        return {"token": token, "email": email}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/buses")
def get_buses(conn: sqlite3.Connection = Depends(get_db)):
    try:
        rows = conn.execute("SELECT * FROM buses ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/buses")
def create_bus(request: Request, payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    bus_name = payload.get("busName")
    from_location = payload.get("fromLocation")
    to_location = payload.get("toLocation")
    start_time = payload.get("startTime")
    contact_number = payload.get("contactNumber")

    if not bus_name or not from_location or not to_location or not start_time or not contact_number:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        conn.execute(
            """
            INSERT INTO buses (busName, fromLocation, toLocation, startTime, contactNumber)
            VALUES (?, ?, ?, ?, ?)
            """,
            (bus_name, from_location, to_location, start_time, contact_number),
        )
        conn.commit()
        return {"success": True, "message": "Bus added successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.delete("/api/buses/{bus_id}")
def delete_bus(bus_id: int, request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    try:
        conn.execute("DELETE FROM buses WHERE id = ?", (bus_id,))
        conn.commit()
        return {"success": True, "message": "Bus deleted successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/trains")
def get_trains(conn: sqlite3.Connection = Depends(get_db)):
    try:
        rows = conn.execute("SELECT * FROM trains ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/trains")
def create_train(request: Request, payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    train_name = payload.get("trainName")
    from_location = payload.get("fromLocation")
    to_location = payload.get("toLocation")
    start_time = payload.get("startTime")
    contact_number = payload.get("contactNumber")

    if not train_name or not from_location or not to_location or not start_time or not contact_number:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        conn.execute(
            """
            INSERT INTO trains (trainName, fromLocation, toLocation, startTime, contactNumber)
            VALUES (?, ?, ?, ?, ?)
            """,
            (train_name, from_location, to_location, start_time, contact_number),
        )
        conn.commit()
        return {"success": True, "message": "Train added successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.delete("/api/trains/{train_id}")
def delete_train(train_id: int, request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    try:
        conn.execute("DELETE FROM trains WHERE id = ?", (train_id,))
        conn.commit()
        return {"success": True, "message": "Train deleted successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/notifications")
def get_notifications(conn: sqlite3.Connection = Depends(get_db)):
    try:
        rows = conn.execute("SELECT * FROM notifications ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/notifications")
def create_notification(request: Request, payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    title = payload.get("title")
    message = payload.get("message")

    if not title or not message:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        conn.execute("INSERT INTO notifications (title, message) VALUES (?, ?)", (title, message))
        conn.commit()
        return {"success": True, "message": "Notification published successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/restaurants")
def get_restaurants(conn: sqlite3.Connection = Depends(get_db)):
    try:
        rows = conn.execute("SELECT * FROM restaurants ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/restaurants")
def create_restaurant(request: Request, payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    name = payload.get("name")
    address = payload.get("address")
    phone = payload.get("phone")

    if not name or not address or not phone:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        conn.execute("INSERT INTO restaurants (name, address, phone) VALUES (?, ?, ?)", (name, address, phone))
        conn.commit()
        return {"success": True, "message": "Restaurant added successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.delete("/api/restaurants/{restaurant_id}")
def delete_restaurant(restaurant_id: int, request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    try:
        conn.execute("DELETE FROM restaurant_menu_items WHERE restaurantId = ?", (restaurant_id,))
        conn.execute("DELETE FROM restaurants WHERE id = ?", (restaurant_id,))
        conn.commit()
        return {"success": True, "message": "Restaurant deleted successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/restaurants/{restaurant_id}/menu")
def get_menu_by_restaurant(restaurant_id: int, conn: sqlite3.Connection = Depends(get_db)):
    try:
        rows = conn.execute(
            "SELECT * FROM restaurant_menu_items WHERE restaurantId = ? ORDER BY createdAt DESC",
            (restaurant_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/restaurants/{restaurant_id}/menu")
def create_menu_item(
    restaurant_id: int,
    request: Request,
    payload: dict[str, Any],
    conn: sqlite3.Connection = Depends(get_db),
):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    item_name = payload.get("itemName")
    price = payload.get("price")
    category = payload.get("category")

    if not item_name or price in (None, "") or not category:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        conn.execute(
            """
            INSERT INTO restaurant_menu_items (restaurantId, itemName, price, category)
            VALUES (?, ?, ?, ?)
            """,
            (restaurant_id, item_name, int(price), category),
        )
        conn.commit()
        return {"success": True, "message": "Menu item added successfully"}
    except (ValueError, TypeError):
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.delete("/api/menu-items/{item_id}")
def delete_menu_item(item_id: int, request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    try:
        conn.execute("DELETE FROM restaurant_menu_items WHERE id = ?", (item_id,))
        conn.commit()
        return {"success": True, "message": "Menu item deleted successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/food-orders")
def create_food_order(request: Request, payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    auth_error, customer_email = require_food_session(request, conn)
    if auth_error:
        return auth_error

    restaurant_id = payload.get("restaurantId")
    customer_name = payload.get("customerName")
    phone = payload.get("phone")
    address = payload.get("address")
    food_item = payload.get("foodItem")
    quantity = payload.get("quantity")
    notes = payload.get("notes")

    if not restaurant_id or not customer_name or not phone or not address or not food_item or not quantity:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        restaurant = conn.execute("SELECT name FROM restaurants WHERE id = ?", (restaurant_id,)).fetchone()
        if restaurant is None:
            return JSONResponse(status_code=400, content={"error": "Invalid restaurant"})

        conn.execute(
            """
            INSERT INTO food_orders
            (restaurantId, restaurantName, customerEmail, customerName, phone, address, foodItem, quantity, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                restaurant_id,
                restaurant["name"],
                customer_email,
                customer_name,
                phone,
                address,
                food_item,
                int(quantity),
                notes,
            ),
        )
        conn.commit()
        return {"success": True, "message": "Food order placed successfully"}
    except (ValueError, TypeError):
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/food-orders/my")
def get_my_food_orders(request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error, customer_email = require_food_session(request, conn)
    if auth_error:
        return auth_error

    try:
        rows = conn.execute(
            "SELECT * FROM food_orders WHERE customerEmail = ? ORDER BY createdAt DESC",
            (customer_email,),
        ).fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/food-orders")
def get_food_orders(request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    try:
        rows = conn.execute("SELECT * FROM food_orders ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.patch("/api/food-orders/{order_id}/accept")
def accept_food_order(order_id: int, request: Request, conn: sqlite3.Connection = Depends(get_db)):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    try:
        conn.execute(
            "UPDATE food_orders SET status = 'accepted', acceptedAt = CURRENT_TIMESTAMP WHERE id = ?",
            (order_id,),
        )
        conn.commit()
        return {"success": True, "message": "Food order accepted"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.patch("/api/food-orders/{order_id}/status")
def update_food_order_status(
    order_id: int,
    request: Request,
    payload: dict[str, Any],
    conn: sqlite3.Connection = Depends(get_db),
):
    auth_error = require_admin_auth(request)
    if auth_error:
        return auth_error

    status = payload.get("status")
    allowed = {"pending", "accepted", "rejected", "on_the_way", "delivered"}

    if not status or status not in allowed:
        return JSONResponse(status_code=400, content={"error": "Invalid status"})

    try:
        conn.execute(
            """
            UPDATE food_orders
            SET status = ?, acceptedAt = CASE WHEN ? = 'accepted' THEN CURRENT_TIMESTAMP ELSE acceptedAt END
            WHERE id = ?
            """,
            (status, status, order_id),
        )
        conn.commit()
        return {"success": True, "message": "Food order status updated"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.get("/api/bookings")
def get_bookings(conn: sqlite3.Connection = Depends(get_db)):
    try:
        rows = conn.execute("SELECT * FROM bookings ORDER BY createdAt DESC").fetchall()
        return [dict(r) for r in rows]
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.post("/api/bookings")
def create_booking(payload: dict[str, Any], conn: sqlite3.Connection = Depends(get_db)):
    hotel_id = payload.get("hotelId")
    hotel_name = payload.get("hotelName")
    guest_name = payload.get("guestName")
    phone = payload.get("phone")
    check_in = payload.get("checkIn")
    check_out = payload.get("checkOut")
    guests = payload.get("guests")

    if not hotel_id or not hotel_name or not guest_name or not phone or not check_in or not check_out or not guests:
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})

    try:
        conn.execute(
            """
            INSERT INTO bookings (hotelId, hotelName, guestName, phone, checkIn, checkOut, guests)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (int(hotel_id), hotel_name, guest_name, phone, check_in, check_out, int(guests)),
        )
        conn.commit()
        return {"success": True, "message": "Booking created successfully"}
    except (ValueError, TypeError):
        return JSONResponse(status_code=400, content={"error": "Missing required fields"})
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.delete("/api/bookings/{booking_id}")
def delete_booking(booking_id: int, conn: sqlite3.Connection = Depends(get_db)):
    try:
        conn.execute("DELETE FROM bookings WHERE id = ?", (booking_id,))
        conn.commit()
        return {"success": True, "message": "Booking deleted successfully"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})


@app.delete("/api/bookings")
def delete_all_bookings(conn: sqlite3.Connection = Depends(get_db)):
    try:
        conn.execute("DELETE FROM bookings")
        conn.commit()
        return {"success": True, "message": "All bookings cleared"}
    except sqlite3.Error as err:
        return JSONResponse(status_code=500, content={"error": str(err)})
