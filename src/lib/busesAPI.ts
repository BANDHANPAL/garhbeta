export interface Bus {
  id?: number;
  busName: string;
  fromLocation: string;
  toLocation: string;
  startTime: string;
  contactNumber: string;
  createdAt?: string;
}

const API_BASE = "/api";
export const ADMIN_TOKEN_KEY = "garhbeta_admin_token";

export const busesAPI = {
  async getAll(): Promise<Bus[]> {
    try {
      const response = await fetch(`${API_BASE}/buses`);
      if (!response.ok) throw new Error("Failed to fetch buses");
      return await response.json();
    } catch (error) {
      console.error("Error fetching buses:", error);
      return [];
    }
  },

  async login(username: string, password: string): Promise<string | null> {
    try {
      const response = await fetch(`${API_BASE}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.token ?? null;
    } catch (error) {
      console.error("Error logging in:", error);
      return null;
    }
  },

  async create(bus: Omit<Bus, "id" | "createdAt">, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/buses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bus),
      });
      if (!response.ok) throw new Error("Failed to add bus");
      return true;
    } catch (error) {
      console.error("Error creating bus:", error);
      return false;
    }
  },

  async delete(id: number, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/buses/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to delete bus");
      return true;
    } catch (error) {
      console.error("Error deleting bus:", error);
      return false;
    }
  },
};
