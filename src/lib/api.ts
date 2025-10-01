const API_BASE_URL = 'http://localhost:3000/api';

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  available: number;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  table_number: number;
  customer_name: string;
  status: 'pending' | 'preparing' | 'served' | 'completed';
  total_amount: number;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  price_at_order: number;
  created_at: string;
  name: string;
  description: string;
  category: string;
  menu_items: {
    name: string;
    description: string;
    category: string;
  };
};

export type OrderWithItems = Order & {
  order_items: OrderItem[];
};

export type DailyReport = {
  date: string;
  total_revenue: number;
  total_orders: number;
  orders: OrderWithItems[];
  popular_items: {
    menu_item_id: string;
    name: string;
    category: string;
    total_quantity: number;
    total_revenue: number;
  }[];
};

export const menuAPI = {
  getAll: async (): Promise<MenuItem[]> => {
    const response = await fetch(`${API_BASE_URL}/menu`);
    return response.json();
  },

  create: async (item: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>): Promise<MenuItem> => {
    const response = await fetch(`${API_BASE_URL}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return response.json();
  },

  update: async (id: string, item: Partial<MenuItem>): Promise<MenuItem> => {
    const response = await fetch(`${API_BASE_URL}/menu/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return response.json();
  },

  delete: async (id: string): Promise<void> => {
    await fetch(`${API_BASE_URL}/menu/${id}`, {
      method: 'DELETE',
    });
  },
};

export const orderAPI = {
  getAll: async (): Promise<OrderWithItems[]> => {
    const response = await fetch(`${API_BASE_URL}/orders`);
    return response.json();
  },

  create: async (order: {
    table_number: number;
    customer_name?: string;
    items: { menu_item_id: string; quantity: number }[];
  }): Promise<OrderWithItems> => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    return response.json();
  },

  updateStatus: async (id: string, status: string): Promise<Order> => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return response.json();
  },

  getDailyReport: async (date: string): Promise<DailyReport> => {
    const response = await fetch(`${API_BASE_URL}/orders/reports/daily/${date}`);
    return response.json();
  },
};
