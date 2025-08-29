import { Customer, Order, Staff, InventoryItem, Invoice } from '../types';

export const customers: Customer[] = [
  {
    id: '1',
    name: 'Marie Dubois',
    email: 'marie.dubois@email.com',
    phone: '+33 6 12 34 56 78',
    address: '15 Rue de la Paix, 75001 Paris',
    created_at: '2024-01-15T09:00:00Z'
  },
  {
    id: '2',
    name: 'Jean Martin',
    email: 'jean.martin@email.com',
    phone: '+33 6 87 65 43 21',
    address: '8 Avenue des Champs, 75008 Paris',
    created_at: '2024-02-20T14:30:00Z'
  },
  {
    id: '3',
    name: 'Sophie Laurent',
    email: 'sophie.laurent@email.com',
    phone: '+33 6 11 22 33 44',
    address: '22 Boulevard Saint-Germain, 75005 Paris',
    created_at: '2024-03-10T11:15:00Z'
  }
];

export const orders: Order[] = [
  {
    id: 'ORD-001',
    customerId: '1',
    customer: customers[0],
    items: [
      {
        id: '1',
        type: 'washing',
        category: 'Vêtements',
        quantity: 5,
        price: 25.00,
        specialInstructions: 'Lavage délicat, pas d\'adoucissant'
      },
      {
        id: '2',
        type: 'ironing',
        category: 'Chemises',
        quantity: 3,
        price: 15.00
      }
    ],
    status: 'processing',
    priority: 'normal',
    pickupDate: '2024-12-28T09:00:00Z',
    deliveryDate: '2024-12-30T17:00:00Z',
    totalAmount: 40.00,
    assignedStaff: 'Pierre Durand',
    created_at: '2024-12-27T10:30:00Z',
    updatedAt: '2024-12-27T14:20:00Z'
  },
  {
    id: 'ORD-002',
    customerId: '2',
    customer: customers[1],
    items: [
      {
        id: '3',
        type: 'dry-cleaning',
        category: 'Costume',
        quantity: 1,
        price: 45.00
      }
    ],
    status: 'ready',
    priority: 'urgent',
    pickupDate: '2024-12-27T14:00:00Z',
    deliveryDate: '2024-12-28T16:00:00Z',
    totalAmount: 45.00,
    assignedStaff: 'Marie Leclerc',
    created_at: '2024-12-26T16:45:00Z',
    updatedAt: '2024-12-27T18:30:00Z'
  },
  {
    id: 'ORD-003',
    customerId: '3',
    customer: customers[2],
    items: [
      {
        id: '4',
        type: 'washing',
        category: 'Linge de maison',
        quantity: 8,
        price: 32.00
      }
    ],
    status: 'collected',
    priority: 'express',
    pickupDate: '2024-12-28T08:00:00Z',
    deliveryDate: '2024-12-29T12:00:00Z',
    totalAmount: 32.00,
    assignedStaff: 'Antoine Moreau',
    created_at: '2024-12-27T20:15:00Z',
    updatedAt: '2024-12-28T08:05:00Z'
  }
];

export const staff: Staff[] = [
  {
    id: '1',
    name: 'Pierre Durand',
    role: 'manager',
    email: 'pierre.durand@laverie.com',
    phone: '+33 6 98 76 54 32',
    isActive: true,
    assignedOrders: ['ORD-001']
  },
  {
    id: '2',
    name: 'Marie Leclerc',
    role: 'operator',
    email: 'marie.leclerc@laverie.com',
    phone: '+33 6 55 44 33 22',
    isActive: true,
    assignedOrders: ['ORD-002']
  },
  {
    id: '3',
    name: 'Antoine Moreau',
    role: 'driver',
    email: 'antoine.moreau@laverie.com',
    phone: '+33 6 77 88 99 00',
    isActive: true,
    assignedOrders: ['ORD-003']
  }
];

export const inventory: InventoryItem[] = [
  {
    id: '1',
    name: 'Lessive liquide Premium',
    category: 'detergent',
    currentStock: 45,
    minThreshold: 20,
    unit: 'L',
    price: 12.50
  },
  {
    id: '2',
    name: 'Adoucissant textile',
    category: 'fabric-softener',
    currentStock: 12,
    minThreshold: 15,
    unit: 'L',
    price: 8.90
  },
  {
    id: '3',
    name: 'Sacs de protection',
    category: 'packaging',
    currentStock: 250,
    minThreshold: 100,
    unit: 'pcs',
    price: 0.15
  },
  {
    id: '4',
    name: 'Cintres plastique',
    category: 'packaging',
    currentStock: 180,
    minThreshold: 200,
    unit: 'pcs',
    price: 0.25
  }
];

export const invoices: Invoice[] = [
  {
    id: 'INV-001',
    orderId: 'ORD-001',
    customerId: '1',
    amount: 40.00,
    status: 'pending',
    dueDate: '2024-12-30T17:00:00Z'
  },
  {
    id: 'INV-002',
    orderId: 'ORD-002',
    customerId: '2',
    amount: 45.00,
    status: 'paid',
    dueDate: '2024-12-28T16:00:00Z',
    paidDate: '2024-12-28T14:30:00Z',
    paymentMethod: 'card'
  },
  {
    id: 'INV-003',
    orderId: 'ORD-003',
    customerId: '3',
    amount: 32.00,
    status: 'pending',
    dueDate: '2024-12-29T12:00:00Z'
  }
];