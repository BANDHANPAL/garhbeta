export interface MenuItem {
  id?: number;
  restaurantId: number;
  itemName: string;
  price: number;
  category: string;
  createdAt?: string;
}

const API_BASE = "/api";

export const menuItemsAPI = {
  async getByRestaurant(restaurantId: number): Promise<MenuItem[]> {
    try {
      const response = await fetch(`${API_BASE}/restaurants/${restaurantId}/menu`);
      if (!response.ok) throw new Error("Failed to fetch menu items");
      return await response.json();
    } catch (error) {
      console.error("Error fetching menu items:", error);
      return [];
    }
  },

  async create(
    restaurantId: number,
    item: Omit<MenuItem, "id" | "restaurantId" | "createdAt">,
    token: string,
  ): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/restaurants/${restaurantId}/menu`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(item),
      });
      if (!response.ok) throw new Error("Failed to add menu item");
      return true;
    } catch (error) {
      console.error("Error adding menu item:", error);
      return false;
    }
  },

  async delete(id: number, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/menu-items/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to delete menu item");
      return true;
    } catch (error) {
      console.error("Error deleting menu item:", error);
      return false;
    }
  },
};
