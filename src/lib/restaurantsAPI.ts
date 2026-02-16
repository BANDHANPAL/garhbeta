export interface Restaurant {
  id?: number;
  name: string;
  address: string;
  phone: string;
  createdAt?: string;
}

const API_BASE = "/api";

export const restaurantsAPI = {
  async getAll(): Promise<Restaurant[]> {
    try {
      const response = await fetch(`${API_BASE}/restaurants`);
      if (!response.ok) throw new Error("Failed to fetch restaurants");
      return await response.json();
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      return [];
    }
  },

  async create(restaurant: Omit<Restaurant, "id" | "createdAt">, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/restaurants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(restaurant),
      });
      if (!response.ok) throw new Error("Failed to create restaurant");
      return true;
    } catch (error) {
      console.error("Error creating restaurant:", error);
      return false;
    }
  },

  async delete(id: number, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/restaurants/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to delete restaurant");
      return true;
    } catch (error) {
      console.error("Error deleting restaurant:", error);
      return false;
    }
  },
};
