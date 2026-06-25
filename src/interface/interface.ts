export interface Product {
  id: string;
  name: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  unit: string;
  imageUrl?: string;
}

export interface Member {
  id: string;
  name: string;
  department: string;
  phone?: string;
  signatureData?: string; // base64
  createdAt: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  qty: number;
  sellPrice: number;
  costPrice: number;
}

export interface Transaction {
  id: string;
  memberId: string;
  memberName: string;
  items: CartItem[];
  total: number;
  totalCost: number;
  profit: number;
  paymentType: 'cash' | 'credit';
  paidAt?: string;
  createdAt: string;
  month: string; // YYYY-MM
}

export interface MonthlyStatement {
  id: string;
  memberId: string;
  memberName: string;
  month: string;
  totalAmount: number;
  paid: boolean;
  paidAt?: string;
  signatureData?: string;
  transactions: string[]; // transaction IDs
  cashPaid: number;
  remaining: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjust';
  qty: number;
  costPrice?: number;
  note: string;
  createdAt: string;
}