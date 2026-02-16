export interface Train {
  id?: number;
  trainName: string;
  fromLocation: string;
  toLocation: string;
  startTime: string;
  contactNumber: string;
  createdAt?: string;
}

const API_BASE = "/api";

export const trainsAPI = {
  async getAll(): Promise<Train[]> {
    try {
      const response = await fetch(`${API_BASE}/trains`);
      if (!response.ok) throw new Error("Failed to fetch trains");
      return await response.json();
    } catch (error) {
      console.error("Error fetching trains:", error);
      return [];
    }
  },

  async create(train: Omit<Train, "id" | "createdAt">, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/trains`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(train),
      });
      if (!response.ok) throw new Error("Failed to add train");
      return true;
    } catch (error) {
      console.error("Error creating train:", error);
      return false;
    }
  },

  async delete(id: number, token: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/trains/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to delete train");
      return true;
    } catch (error) {
      console.error("Error deleting train:", error);
      return false;
    }
  },
};
