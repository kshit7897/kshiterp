export type PartyType = 'CUSTOMER' | 'SUPPLIER';
export type UnitType = 'PCS' | 'KG' | 'BOX' | 'TON' | 'LTR';
export type TransactionType = 'SALE' | 'PURCHASE';
export type PaymentMode = 'CASH' | 'ONLINE' | 'CREDIT';
export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'ACCOUNTANT';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  active: boolean;
  permissions: string[];
}

export interface Party {
  id: string;
  name: string;
  type: PartyType;
  phone: string;
  email?: string;
  gst?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  balance: number; // Positive = Receivable (Dr), Negative = Payable (Cr)
}

export interface Item {
  id: string;
  name: string;
  hsn?: string;
  unit: UnitType;
  purchaseRate: number;
  saleRate: number;
  taxPercent: number;
  stock: number;
}

export interface InvoiceItem {
  itemId: string;
  itemName: string; // Cached name
  qty: number;
  rate: number;
  discountPercent: number;
  taxPercent: number;
  amount: number; // Final amount including tax/disc
}

export interface Invoice {
  id: string;
  date: string; // ISO Date
  invoiceNo: string;
  type: TransactionType;
  partyId: string;
  partyName: string; // Cached
  items: InvoiceItem[];
  totalAmount: number;
  paymentMode: PaymentMode;
  dueDate?: string;
}

export interface Payment {
  id: string;
  date: string;
  partyId: string;
  amount: number;
  type: 'RECEIVED' | 'PAID'; // Received from customer, Paid to supplier
  note?: string;
}

// Stats for dashboard
export interface DashboardStats {
  totalSales: number;
  totalPurchase: number;
  receivables: number;
  lowStockCount: number;
}

export interface CompanyProfile {
  name: string;
  address: string;
  gst: string;
  phone: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  description: string;
  type: 'INVOICE' | 'PAYMENT';
  debit: number;  // Money coming in / Receivable increase
  credit: number; // Money going out / Receivable decrease
  balance: number; // Running balance
}