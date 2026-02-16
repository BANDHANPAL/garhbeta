export interface FoodOrder {
  id?: number;
  restaurantId?: number;
  restaurantName?: string;
  customerName: string;
  phone: string;
  address: string;
  foodItem: string;
  quantity: number;
  notes?: string;
  status?: "pending" | "accepted" | "rejected" | "on_the_way" | "delivered";
  createdAt?: string;
  acceptedAt?: string | null;
}

const API_BASE = "/api";
export const FOOD_CUSTOMER_TOKEN_KEY = "garhbeta_food_customer_token";
export const FOOD_CUSTOMER_EMAIL_KEY = "garhbeta_food_customer_email";

export const foodOrdersAPI = {
  async loginWithEmail(email: string): Promise<{ token: string; email: string } | null> {
    try {
      const response = await fetch(`${API_BASE}/food-auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error("Failed to login with email");
      return await response.json();
    } catch (error) {
      console.error("Error logging in with email:", error);
      return null;
    }
  },

  async create(
    order: Omit<FoodOrder, "id" | "status" | "createdAt" | "acceptedAt" | "restaurantName">,
    token: string,
  ): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/food-orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(order),
      });
      if (!response.ok) throw new Error("Failed to place food order");
      return true;
    } catch (error) {
      console.error("Error placing food order:", error);
      return false;
    }
  },

  async getMine(token: string): Promise<FoodOrder[]> {
    try {
      const response = await fetch(`${API_BASE}/food-orders/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch customer food orders");
      return await response.json();
    } catch (error) {
      console.error("Error fetching customer food orders:", error);
      return [];
    }
  },

  async getAll(token: string): Promise<FoodOrder[]> {
    try {
      const response = await fetch(`${API_BASE}/food-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch food orders");
      return await response.json();
    } catch (error) {
      console.error("Error fetching food orders:", error);
      return [];
    }
  },

  async accept(id: number, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/food-orders/${id}/accept`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to accept food order");
      return true;
    } catch (error) {
      console.error("Error accepting food order:", error);
      return false;
    }
  },

  async updateStatus(
    id: number,
    status: "pending" | "accepted" | "rejected" | "on_the_way" | "delivered",
    token: string,
  ): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/food-orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update food order status");
      return true;
    } catch (error) {
      console.error("Error updating food order status:", error);
      return false;
    }
  },
};
