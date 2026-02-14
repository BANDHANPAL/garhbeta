# Backend Setup Guide

This project now includes a Node.js/Express backend for storing hotel bookings in a SQLite database.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Run both frontend and backend simultaneously
```bash
npm run dev:all
```

This will start:
- **Frontend**: http://localhost:8080 (Vite dev server)
- **Backend**: http://localhost:3001 (Express API server)

### 3. Or run them separately

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
npm run dev:server
```

## API Endpoints

All endpoints are at `http://localhost:3001/api`

### GET all bookings
```
GET /api/bookings
```

### Create a booking
```
POST /api/bookings
Content-Type: application/json

{
  "hotelId": 1,
  "hotelName": "Shilabati River View Hotel",
  "guestName": "John Doe",
  "phone": "+91 9876543210",
  "checkIn": "2024-02-15",
  "checkOut": "2024-02-18",
  "guests": 2
}
```

### Delete a booking
```
DELETE /api/bookings/:id
```

### Delete all bookings
```
DELETE /api/bookings
```

### Health check
```
GET /api/health
```

## Database

- **Type**: SQLite
- **Location**: `./data/bookings.db` (auto-created)
- **Table**: `bookings`

## Viewing Bookings

Visit http://localhost:8080/bookings to see all bookings with options to:
- View all booking details
- Delete individual bookings
- Download bookings as JSON
- Clear all bookings

## Features

✅ Hotel booking form saves to database  
✅ View all bookings with timestamps  
✅ Delete bookings  
✅ Download bookings as JSON  
✅ Responsive admin interface  
✅ Error handling with toast notifications  

## Troubleshooting

**"Failed to book" error?**
- Make sure the backend server is running: `npm run dev:server`
- Check console for error messages
- Verify CORS is enabled (it is in the current setup)

**Database file not created?**
- The database is auto-created in `./data/` folder
- Check that you have write permissions in the directory

**Port already in use?**
- Frontend: Change port in `vite.config.ts`
- Backend: Edit PORT in `server/index.ts` and update `API_BASE` in `src/lib/bookingsAPI.ts`
