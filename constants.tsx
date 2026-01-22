
import { Product, UserProfile, UserRole, OrderStatus, Order } from './types';

// Fix: Rename properties 'image' to 'imageUrl', 'minBatchQty' to 'minLotQuantity', and 'currentBatchCount' to 'currentLotQuantity'
// Fix: Add missing 'active' property required by Product type
export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Camiseta Algodão Premium', price: 45.90, category: 'Roupas', imageUrl: 'https://picsum.photos/seed/tee/400/400', minLotQuantity: 10, currentLotQuantity: 7, active: true },
  { id: '2', name: 'Calça Jeans Slim', price: 89.90, category: 'Roupas', imageUrl: 'https://picsum.photos/seed/jeans/400/400', minLotQuantity: 5, currentLotQuantity: 2, active: true },
  { id: '3', name: 'Moletom Canguru Black', price: 120.00, category: 'Roupas', imageUrl: 'https://picsum.photos/seed/hoodie/400/400', minLotQuantity: 8, currentLotQuantity: 8, active: true },
  { id: '4', name: 'Boné Trucker Classic', price: 35.00, category: 'Acessórios', imageUrl: 'https://picsum.photos/seed/cap/400/400', minLotQuantity: 12, currentLotQuantity: 4, active: true },
];

// Fix: Change 'User' to 'UserProfile' and add missing 'active' and 'createdAt' properties
export const INITIAL_USERS: UserProfile[] = [
  { id: 'u1', name: 'Admin Principal', phone: '11999999999', role: UserRole.ADMIN, active: true, createdAt: new Date() },
  { id: 'u2', name: 'Vendedora Ana', phone: '11888888888', role: UserRole.SALES, active: true, createdAt: new Date() },
  { id: 'u3', name: 'Separador Carlos', phone: '11777777777', role: UserRole.PICKER, active: true, createdAt: new Date() },
  { id: 'c1', name: 'Loja da Maria', phone: '11666666666', role: UserRole.CLIENT, active: true, createdAt: new Date() },
];

// Fix: Change 'price' to 'unitPrice' in items and add missing 'totalQuantity' property to match Order and OrderItem types
export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-101',
    clientId: 'c1',
    clientName: 'Loja da Maria',
    items: [{ productId: '1', productName: 'Camiseta Algodão Premium', quantity: 3, unitPrice: 45.90 }],
    total: 137.70,
    totalQuantity: 3,
    status: OrderStatus.RECEIVED,
    createdAt: new Date(),
  },
  {
    id: 'ORD-102',
    clientId: 'c1',
    clientName: 'Loja da Maria',
    items: [{ productId: '3', productName: 'Moletom Canguru Black', quantity: 2, unitPrice: 120.00 }],
    total: 240.00,
    totalQuantity: 2,
    status: OrderStatus.APPROVED,
    createdAt: new Date(),
  },
];
