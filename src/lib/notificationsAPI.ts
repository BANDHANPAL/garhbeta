export interface NotificationItem {
  id?: number;
  title: string;
  message: string;
  createdAt?: string;
}

const API_BASE = "/api";

export const notificationsAPI = {
  async getAll(): Promise<NotificationItem[]> {
    try {
      const response = await fetch(`${API_BASE}/notifications`);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      return await response.json();
    } catch (error) {
      console.error("Error fetching notifications:", error);
      return [];
    }
  },

  async create(notification: Omit<NotificationItem, "id" | "createdAt">, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/notifications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(notification),
      });
      if (!response.ok) throw new Error("Failed to publish notification");
      return true;
    } catch (error) {
      console.error("Error publishing notification:", error);
      return false;
    }
  },
};
