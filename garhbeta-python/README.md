# garhbeta-python

Python-only Garhbeta Explorer project.

## Stack
- FastAPI
- SQLite (`data/garhbeta.db`)
- Jinja2 templates + plain CSS

## Quick start (Windows PowerShell)

```powershell
cd garhbeta-python
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open: `http://127.0.0.1:8000`

## HTML routes
- `GET /`
- `GET /bookings`
- `GET /bustimetable`
- `GET /traintimetable`
- `GET /food`
- `GET /admin`
- `GET /foodadmin`

## API routes
- `GET /api/health`

### Admin auth
- `POST /api/admin/login`

### Food auth
- `POST /api/food-auth/login`

### Buses
- `GET /api/buses`
- `POST /api/buses` (admin token)
- `DELETE /api/buses/{id}` (admin token)

### Trains
- `GET /api/trains`
- `POST /api/trains` (admin token)
- `DELETE /api/trains/{id}` (admin token)

### Notifications
- `GET /api/notifications`
- `POST /api/notifications` (admin token)

### Restaurants and menu
- `GET /api/restaurants`
- `POST /api/restaurants` (admin token)
- `DELETE /api/restaurants/{id}` (admin token)
- `GET /api/restaurants/{id}/menu`
- `POST /api/restaurants/{id}/menu` (admin token)
- `DELETE /api/menu-items/{id}` (admin token)

### Food orders
- `POST /api/food-orders` (food session token)
- `GET /api/food-orders/my` (food session token)
- `GET /api/food-orders` (admin token)
- `PATCH /api/food-orders/{id}/accept` (admin token)
- `PATCH /api/food-orders/{id}/status` (admin token)

### Bookings
- `GET /api/bookings`
- `POST /api/bookings`
- `DELETE /api/bookings/{id}`
- `DELETE /api/bookings`