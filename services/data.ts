import { Party, Item, Invoice, Payment, DashboardStats, CompanyProfile, User, UserRole, PartyType, LedgerEntry } from '../types';

// --- MOCK DATA ---
const MOCK_PARTIES: Party[] = [
  { id: 'p1', name: 'Ramesh Traders', type: 'CUSTOMER', phone: '9876543210', balance: 15000, address: '12, MG Road', city: 'Mumbai', state: 'Maharashtra', gst: '27ABCDE1234F1Z5' },
  { id: 'p2', name: 'Global Suppliers', type: 'SUPPLIER', phone: '9988776655', balance: -25000, address: 'Plot 4, GIDC', city: 'Surat', state: 'Gujarat', gst: '24XYZAB1234F1Z5' },
  { id: 'p3', name: 'Suresh Retail', type: 'CUSTOMER', phone: '8877665544', balance: 500, address: 'Station Road', city: 'Pune', state: 'Maharashtra' },
];

const MOCK_ITEMS: Item[] = [
  { id: 'i1', name: 'Cement Bag (50kg)', unit: 'PCS', purchaseRate: 350, saleRate: 400, taxPercent: 18, stock: 150, hsn: '2523' },
  { id: 'i2', name: 'Steel Rod (10mm)', unit: 'TON', purchaseRate: 45000, saleRate: 52000, taxPercent: 18, stock: 5, hsn: '7214' }, // Low stock
  { id: 'i3', name: 'Paint (White)', unit: 'LTR', purchaseRate: 200, saleRate: 350, taxPercent: 12, stock: 40, hsn: '3209' },
];

const MOCK_INVOICES: Invoice[] = [
  { 
    id: 'inv1', date: new Date(Date.now() - 86400000 * 2).toISOString(), invoiceNo: 'SALE-001', type: 'SALE', partyId: 'p1', partyName: 'Ramesh Traders',
    paymentMode: 'CREDIT', totalAmount: 5000, dueDate: new Date(Date.now() + 86400000 * 13).toISOString(),
    items: [{ itemId: 'i1', itemName: 'Cement Bag', qty: 12, rate: 400, discountPercent: 0, taxPercent: 18, amount: 5000 }] 
  },
  {
    id: 'inv2', date: new Date(Date.now() - 86400000 * 5).toISOString(), invoiceNo: 'PUR-001', type: 'PURCHASE', partyId: 'p2', partyName: 'Global Suppliers',
    paymentMode: 'CREDIT', totalAmount: 25000, items: []
  }
];

const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin User', username: 'admin', role: 'ADMIN', active: true, permissions: ['ALL'] },
  { id: 'u2', name: 'Staff User', username: 'staff', role: 'STAFF', active: true, permissions: ['CREATE_INVOICE', 'VIEW_PARTIES'] }
];

const INITIAL_COMPANY: CompanyProfile = {
  name: 'Gurukrupa Construction Materials',
  address: 'Shop 42, Hardware Market, City Center, Gujarat - 390001',
  gst: '24ABCDE1234F1Z5',
  phone: '+91 98765 43210'
};

// --- SERVICE CLASS ---
class DataService {
  private parties: Party[] = [...MOCK_PARTIES];
  private items: Item[] = [...MOCK_ITEMS];
  private invoices: Invoice[] = [...MOCK_INVOICES];
  private payments: Payment[] = [];
  private users: User[] = [...MOCK_USERS];
  private company: CompanyProfile = INITIAL_COMPANY;

  // --- PARTIES ---
  getParties(type?: 'CUSTOMER' | 'SUPPLIER'): Party[] {
    if (type) return this.parties.filter(p => p.type === type);
    return this.parties;
  }

  getPartyById(id: string): Party | undefined {
    return this.parties.find(p => p.id === id);
  }

  addParty(details: Partial<Party>): Party {
    const newParty: Party = {
      id: Math.random().toString(36).substr(2, 9),
      name: details.name || 'Unknown',
      type: details.type || 'CUSTOMER',
      phone: details.phone || '',
      email: details.email || '',
      gst: details.gst || '',
      address: details.address || '',
      city: details.city || '',
      state: details.state || '',
      pincode: details.pincode || '',
      balance: 0 // Always start with 0, add opening balance via transaction/payment if needed
    };
    this.parties.push(newParty);
    return newParty;
  }

  updatePartyBalance(id: string, amount: number) {
    const party = this.parties.find(p => p.id === id);
    if (party) {
      party.balance += amount;
    }
  }

  // --- ITEMS ---
  getItems(): Item[] {
    return this.items;
  }

  addItem(item: Omit<Item, 'id'>) {
    const newItem = { ...item, id: Math.random().toString(36).substr(2, 9) };
    this.items.push(newItem);
  }

  updateStock(itemId: string, qtyChange: number) {
    const item = this.items.find(i => i.id === itemId);
    if (item) {
      item.stock += qtyChange;
    }
  }

  // --- TRANSACTIONS ---
  getInvoices(limit?: number): Invoice[] {
    const sorted = [...this.invoices].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return limit ? sorted.slice(0, limit) : sorted;
  }

  createInvoice(invoice: Omit<Invoice, 'id'>) {
    const newInvoice = { ...invoice, id: Math.random().toString(36).substr(2, 9) };
    this.invoices.push(newInvoice);

    // Update Party Balance
    const balanceChange = invoice.type === 'SALE' ? invoice.totalAmount : -invoice.totalAmount;
    
    // Impact balance for all for simplicity in this mock, or strictly for CREDIT
    this.updatePartyBalance(invoice.partyId, balanceChange);

    // Update Stock
    invoice.items.forEach(item => {
      const stockChange = invoice.type === 'SALE' ? -item.qty : item.qty;
      this.updateStock(item.itemId, stockChange);
    });

    return newInvoice;
  }

  addPayment(payment: Omit<Payment, 'id'>) {
    const newPayment = { ...payment, id: Math.random().toString(36).substr(2, 9) };
    this.payments.push(newPayment);
    
    // Payment Received (from Customer) -> Reduces their debt (balance goes down)
    // Payment Paid (to Supplier) -> Reduces our debt (balance goes up, closer to 0 or positive)
    const balanceChange = payment.type === 'RECEIVED' ? -payment.amount : payment.amount;
    this.updatePartyBalance(payment.partyId, balanceChange);
  }

  // --- REPORTS ---
  getPartyLedger(partyId: string, startDate?: string, endDate?: string): LedgerEntry[] {
    const party = this.getPartyById(partyId);
    if (!party) return [];

    // 1. Get Invoices for this party
    const partyInvoices = this.invoices.filter(i => i.partyId === partyId).map(inv => ({
      id: inv.id,
      date: inv.date,
      description: `${inv.type} Invoice #${inv.invoiceNo}`,
      type: 'INVOICE' as const,
      // For Customer: Sale increases Debit (Receivable)
      // For Supplier: Purchase increases Credit (Payable) -> treated as negative balance logic usually
      // To simplify: Standard Ledger: Debit (You Receive/Asset), Credit (You Give/Liability)
      // Customer: Sale = Debit, Payment = Credit.
      // Supplier: Purchase = Credit, Payment = Debit.
      
      debit: party.type === 'CUSTOMER' && inv.type === 'SALE' ? inv.totalAmount : 0, 
      credit: party.type === 'SUPPLIER' && inv.type === 'PURCHASE' ? inv.totalAmount : 0,
      
      // Handling Purchase Return or Sales Return would swap these, but simpler model here:
      rawAmount: inv.totalAmount
    }));

    // 2. Get Payments for this party
    const partyPayments = this.payments.filter(p => p.partyId === partyId).map(pay => ({
      id: pay.id,
      date: pay.date,
      description: `Payment ${pay.type === 'RECEIVED' ? 'Received' : 'Paid'}`,
      type: 'PAYMENT' as const,
      debit: party.type === 'SUPPLIER' && pay.type === 'PAID' ? pay.amount : 0,
      credit: party.type === 'CUSTOMER' && pay.type === 'RECEIVED' ? pay.amount : 0,
      rawAmount: pay.amount
    }));

    // 3. Merge and Sort
    let allEntries = [...partyInvoices, ...partyPayments].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 4. Calculate Running Balance
    let runningBalance = 0;
    const ledger: LedgerEntry[] = allEntries.map(entry => {
        // Customer: Debit (+), Credit (-)
        // Supplier: Credit (+), Debit (-) -- usually supplier balance is shown as Credit Balance
        
        if (party.type === 'CUSTOMER') {
            runningBalance += (entry.debit - entry.credit);
        } else {
            // Supplier
            runningBalance += (entry.credit - entry.debit); 
        }

        return {
            id: entry.id,
            date: entry.date,
            description: entry.description,
            type: entry.type,
            debit: entry.debit,
            credit: entry.credit,
            balance: runningBalance
        };
    });

    return ledger;
  }

  // --- STATS ---
  getDashboardStats(): DashboardStats {
    const totalSales = this.invoices
      .filter(i => i.type === 'SALE')
      .reduce((acc, curr) => acc + curr.totalAmount, 0);
      
    const totalPurchase = this.invoices
      .filter(i => i.type === 'PURCHASE')
      .reduce((acc, curr) => acc + curr.totalAmount, 0);

    const receivables = this.parties
      .filter(p => p.balance > 0)
      .reduce((acc, curr) => acc + curr.balance, 0);

    const lowStockCount = this.items.filter(i => i.stock < 10).length;

    return { totalSales, totalPurchase, receivables, lowStockCount };
  }

  getChartData() {
    return [
      { name: 'Jan', Sale: 4000, Purchase: 2400 },
      { name: 'Feb', Sale: 3000, Purchase: 1398 },
      { name: 'Mar', Sale: 2000, Purchase: 9800 },
      { name: 'Apr', Sale: 2780, Purchase: 3908 },
      { name: 'May', Sale: 1890, Purchase: 4800 },
      { name: 'Jun', Sale: 2390, Purchase: 3800 },
    ];
  }

  // --- SETTINGS ---
  getCompanyProfile() { return this.company; }
  updateCompanyProfile(profile: CompanyProfile) { this.company = profile; }
  
  getUsers() { return this.users; }
  authenticate(u: string, p: string) {
    return (u === 'admin' && p === 'admin') || (u === 'staff' && p === 'staff');
  }
}

export const api = new DataService();