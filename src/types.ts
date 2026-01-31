export enum MenuCategory {
  STEAK = 'Steak',
  SIDE = 'Side Dish',
  DRINK = 'Minuman',
  DESSERT = 'Dessert'
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: MenuCategory;
  image: string;
  description: string;
  available: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
  notes: string;
}

export enum OrderStatus {
  PENDING = 'Menunggu',
  PROCESSING = 'Diproses',
  READY = 'Siap Saji',
  COMPLETED = 'Selesai'
}

export enum PaymentMethod {
  QRIS = 'QRIS',
  CASH = 'Kasir'
}

export interface Voucher {
  code: string;
  type: 'DISCOUNT' | 'B1G2'; // Discount % or Buy 1 Get 2
  targetMenuItemId: string;
  value: number; // Percentage (e.g., 0.2 for 20%) or ignored for B1G2
  description: string;
  startTime: string; // HH:MM format, e.g., "10:00"
  endTime: string; // HH:MM format, e.g., "22:00"
}

export interface Order {
  id: string;
  tableNumber: string;
  customerName: string;
  items: CartItem[];
  totalAmount: number;
  discountAmount: number; // New Field
  appliedVoucherCode?: string; // New Field
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  timestamp: number;
  isPaid: boolean;
}