export interface Booking {
  id?: number;
  hotelId: number;
  hotelName: string;
  guestName: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  createdAt?: string;
}

// Use same-origin so the app works when accessed via Cloudflare Tunnel/custom domains.
// Vite dev server proxies `/api` to the local backend (see `vite.config.ts`).
const API_BASE = "/api";

export const bookingsAPI = {
  async getAll(): Promise<Booking[]> {
    try {
      const response = await fetch(`${API_BASE}/bookings`);
      if (!response.ok) throw new Error("Failed to fetch bookings");
      return await response.json();
    } catch (error) {
      console.error("Error fetching bookings:", error);
      return [];
    }
  },

  async create(booking: Omit<Booking, "id" | "createdAt">): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking),
      });
      if (!response.ok) throw new Error("Failed to create booking");
      return true;
    } catch (error) {
      console.error("Error creating booking:", error);
      return false;
    }
  },

  async delete(id: number): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/bookings/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete booking");
      return true;
    } catch (error) {
      console.error("Error deleting booking:", error);
      return false;
    }
  },

  async deleteAll(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/bookings`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete all bookings");
      return true;
    } catch (error) {
      console.error("Error deleting bookings:", error);
      return false;
    }
  },
};
