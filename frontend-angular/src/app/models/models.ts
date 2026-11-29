export interface Stats {
  usersCount: number;
  productsCount: number;
  ordersCount: number;
}

export interface Product {
  _id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl?: string;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price?: number;
}

export interface Order {
  _id: string;
  user?: { name?: string; email?: string } | null;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  user: { name: string; email: string; role: string };
}

export type ProductPayload = Omit<Product, '_id'>;
