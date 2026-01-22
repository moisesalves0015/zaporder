
export enum UserRole {
  CLIENT = 'client',
  SALES = 'seller',
  PICKER = 'picker',
  ADMIN = 'admin'
}

export enum OrderStatus {
  RECEIVED = 'received',
  APPROVED = 'approved',
  PICKING = 'separating',
  SENT = 'sent'
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  active: boolean;
  createdAt: any;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  minLotQuantity: number;
  currentLotQuantity: number;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id?: string;
  clientId: string;
  clientName: string;
  items: OrderItem[];
  total: number;
  totalQuantity: number;
  status: OrderStatus;
  createdAt: any;
  approvedAt?: any;
  sellerId?: string;
}

export interface Lot {
  id: string;
  productId: string;
  minQuantity: number;
  currentQuantity: number;
  isClosed: boolean;
  closedAt?: any;
}
