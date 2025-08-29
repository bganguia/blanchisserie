export interface User {
  id?: number;
  staffId: number;
  username: string;
  email: string;
  password?: string;
  role: 'admin' | 'manager' | 'operator' | 'driver';
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  type: 'washing' | 'ironing' | 'dry-cleaning';
  category: string;
  quantity: number;
  price: number;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  customer_id: string;
  customer: Customer;
  items: OrderItem[];
  status: 'pending' | 'collected' | 'processing' | 'washing' | 'drying' | 'ironing' | 'ready' | 'delivered';
  priority: 'normal' | 'urgent' | 'express';
  pickupDate: string;
  deliveryDate: string;
  totalAmount: number;
  notes?: string;
  assignedStaff?: string;
  created_at: string;
  updatedAt: string;
}

export interface Staff {
  id: string;
  name: string;
  role: 'admin' | 'manager' | 'operator' | 'driver';
  email: string;
  phone: string;
  isActive: boolean;
  assignedOrders: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'detergent' | 'fabric-softener' | 'packaging' | 'equipment';
  currentStock: number;
  minThreshold: number;
  unit: string;
  price: number;
}

export interface Invoice {
  id: string;
  orderId: string;
  customerId: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
  paidDate?: string;
  paymentMethod?: 'cash' | 'card' | 'online' | 'bank-transfer';
}