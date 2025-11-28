import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/data';
import { InvoiceItem, Party, Item, TransactionType } from '../types';
import { Trash2, Plus, Calculator, Save, AlertTriangle, Building, Phone, Mail, X } from 'lucide-react';

const TransactionForm: React.FC = () => {
  const navigate = useNavigate();
  
  // -- Form State --
  const [type, setType] = useState<TransactionType>('SALE');
  const [partySearch, setPartySearch] = useState('');
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [paymentMode, setPaymentMode] = useState('CREDIT');
  const [error, setError] = useState<string | null>(null);

  // -- Add Party Modal State --
  const [showAddPartyModal, setShowAddPartyModal] = useState(false);
  const [newPartyForm, setNewPartyForm] = useState({
    name: '', 
    type: 'CUSTOMER' as any,
    phone: '',
    email: '',
    gst: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  // -- Master Data for Autocomplete --
  const allParties = api.getParties();
  const allItems = api.getItems();

  const [filteredParties, setFilteredParties] = useState<Party[]>([]);
  
  // -- Item Line Entry State --
  const [currentItemSearch, setCurrentItemSearch] = useState('');
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<Item | null>(null);
  const [currentLine, setCurrentLine] = useState<Partial<InvoiceItem>>({ qty: 1, discountPercent: 0, taxPercent: 0 });

  // Filter parties based on search
  useEffect(() => {
    if (partySearch && !selectedParty) {
      setFilteredParties(allParties.filter(p => p.name.toLowerCase().includes(partySearch.toLowerCase())));
    } else {
      setFilteredParties([]);
    }
  }, [partySearch, allParties, selectedParty]);

  // Calculations
  const calculateLineAmount = (qty: number, rate: number, disc: number, tax: number) => {
    const base = qty * rate;
    const afterDisc = base - (base * (disc / 100));
    const withTax = afterDisc + (afterDisc * (tax / 100));
    return parseFloat(withTax.toFixed(2));
  };

  const addItem = () => {
    if (!selectedInventoryItem) return;
    const amount = calculateLineAmount(
      currentLine.qty || 1, 
      type === 'SALE' ? selectedInventoryItem.saleRate : selectedInventoryItem.purchaseRate,
      currentLine.discountPercent || 0,
      selectedInventoryItem.taxPercent
    );

    const newItem: InvoiceItem = {
      itemId: selectedInventoryItem.id,
      itemName: selectedInventoryItem.name,
      qty: currentLine.qty || 1,
      rate: type === 'SALE' ? selectedInventoryItem.saleRate : selectedInventoryItem.purchaseRate,
      discountPercent: currentLine.discountPercent || 0,
      taxPercent: selectedInventoryItem.taxPercent,
      amount
    };

    setItems([...items, newItem]);
    // Reset Line
    setCurrentItemSearch('');
    setSelectedInventoryItem(null);
    setCurrentLine({ qty: 1, discountPercent: 0, taxPercent: 0 });
  };

  const handleSubmit = () => {
    if (!selectedParty) { setError("Please select a party"); return; }
    if (items.length === 0) { setError("Please add at least one item"); return; }

    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

    const invoice = api.createInvoice({
      invoiceNo: `${type === 'SALE' ? 'INV' : 'PUR'}-${Math.floor(Math.random()*1000)}`,
      date: new Date().toISOString(),
      type,
      partyId: selectedParty.id,
      partyName: selectedParty.name,
      items,
      totalAmount,
      paymentMode: paymentMode as any
    });

    // Navigate to preview
    navigate('/invoice/preview', { state: { invoice } });
  };

  // Open Modal logic
  const handleInitiateAddParty = () => {
    setNewPartyForm({
        name: partySearch, // Pre-fill name from search
        type: type === 'SALE' ? 'CUSTOMER' : 'SUPPLIER',
        phone: '',
        email: '',
        gst: '',
        address: '',
        city: '',
        state: 'Gujarat',
        pincode: ''
    });
    setShowAddPartyModal(true);
    setFilteredParties([]); // Hide dropdown
  };

  const handleSaveParty = (e: React.FormEvent) => {
      e.preventDefault();
      const newP = api.addParty(newPartyForm);
      setSelectedParty(newP);
      setPartySearch(newP.name);
      setShowAddPartyModal(false);
  };

  const grandTotal = items.reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Toggle */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800">New Transaction</h2>
        <div className="bg-slate-100 p-1 rounded-lg flex">
          <button 
            onClick={() => setType('SALE')} 
            className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${type === 'SALE' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
          >
            Sale
          </button>
          <button 
            onClick={() => setType('PURCHASE')} 
            className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${type === 'PURCHASE' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500'}`}
          >
            Purchase
          </button>
        </div>
      </div>

      {/* Validation Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 text-sm animate-pulse">
          <AlertTriangle size={16} />
          {error}
          <button onClick={() => setError(null)} className="ml-auto font-bold">&times;</button>
        </div>
      )}

      {/* Party Selection (Autocomplete) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative z-20">
        <label className="block text-sm font-medium text-slate-700 mb-2">Party Name</label>
        <div className="relative">
          <input 
            type="text" 
            className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
            placeholder="Search party..."
            value={partySearch}
            onChange={(e) => {
              setPartySearch(e.target.value);
              setSelectedParty(null);
            }}
          />
          {/* Dropdown */}
          {partySearch && !selectedParty && (
            <div className="absolute w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto z-30">
              {filteredParties.map(p => (
                <button 
                  key={p.id}
                  className="w-full text-left p-3 hover:bg-slate-50 border-b border-slate-50 last:border-0"
                  onClick={() => {
                    setSelectedParty(p);
                    setPartySearch(p.name);
                    setFilteredParties([]);
                  }}
                >
                  <p className="font-medium text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.type} • {p.phone}</p>
                </button>
              ))}
              {filteredParties.length === 0 && (
                <button 
                  onClick={handleInitiateAddParty}
                  className="w-full text-left p-3 text-blue-600 font-medium hover:bg-blue-50 flex items-center gap-2"
                >
                  <Plus size={16} /> Add New Party "{partySearch}"
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Item Entry Grid */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
        <h3 className="font-semibold text-slate-800 border-b border-slate-100 pb-2">Add Items</h3>
        
        {/* Mobile-Friendly Grid for Inputs */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-3 items-end">
          <div className="col-span-2 md:col-span-4 relative">
            <label className="text-xs font-medium text-slate-500 mb-1 block">Item</label>
            <input 
              className="w-full p-2 border border-slate-200 rounded"
              placeholder="Search Item"
              value={currentItemSearch}
              onChange={(e) => {
                setCurrentItemSearch(e.target.value);
                // Simple inline find for prototype
                const found = allItems.find(i => i.name.toLowerCase().includes(e.target.value.toLowerCase()));
                if(found && e.target.value.length > 2) setSelectedInventoryItem(found);
              }}
            />
            {/* Simple autocomplete hint */}
            {currentItemSearch && !selectedInventoryItem && (
               <div className="absolute top-full left-0 w-full bg-white border shadow-lg z-10 max-h-40 overflow-auto">
                 {allItems.filter(i=>i.name.toLowerCase().includes(currentItemSearch.toLowerCase())).map(i => (
                   <div key={i.id} onClick={()=>{setSelectedInventoryItem(i); setCurrentItemSearch(i.name)}} className="p-2 hover:bg-slate-50 text-sm cursor-pointer">{i.name}</div>
                 ))}
               </div>
            )}
          </div>
          
          <div className="col-span-1 md:col-span-2">
            <label className="text-xs font-medium text-slate-500 mb-1 block">Qty</label>
            <input 
              type="number" className="w-full p-2 border border-slate-200 rounded"
              value={currentLine.qty}
              onChange={e => setCurrentLine({...currentLine, qty: parseFloat(e.target.value)})}
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="text-xs font-medium text-slate-500 mb-1 block">Rate</label>
            <input 
              type="number" disabled className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-500"
              value={selectedInventoryItem ? (type === 'SALE' ? selectedInventoryItem.saleRate : selectedInventoryItem.purchaseRate) : ''}
            />
          </div>

          <div className="col-span-1 md:col-span-2">
             <label className="text-xs font-medium text-slate-500 mb-1 block">Disc %</label>
             <input 
               type="number" className="w-full p-2 border border-slate-200 rounded"
               value={currentLine.discountPercent}
               onChange={e => setCurrentLine({...currentLine, discountPercent: parseFloat(e.target.value)})}
             />
          </div>

          <div className="col-span-1 md:col-span-2">
            <button 
              onClick={addItem}
              disabled={!selectedInventoryItem}
              className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50 flex justify-center items-center gap-1"
            >
              <Plus size={16} /> Add
            </button>
          </div>
        </div>

        {/* Added Items List */}
        <div className="mt-6 border rounded-lg overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Item</th>
                  <th className="p-3 text-right">Qty</th>
                  <th className="p-3 text-right">Rate</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-3 font-medium">{item.itemName}</td>
                    <td className="p-3 text-right">{item.qty}</td>
                    <td className="p-3 text-right">{item.rate}</td>
                    <td className="p-3 text-right font-bold">₹{item.amount}</td>
                    <td className="p-3 text-center">
                      <button onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">No items added yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
        </div>
      </div>

      {/* Footer / Summary */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-auto">
          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">Payment Mode</label>
          <div className="flex bg-slate-100 p-1 rounded">
            {['CASH', 'ONLINE', 'CREDIT'].map(m => (
              <button 
                key={m}
                onClick={() => setPaymentMode(m)}
                className={`flex-1 px-4 py-1.5 rounded text-xs font-bold transition-all ${paymentMode === m ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
           <div className="text-right">
             <span className="text-sm text-slate-500 block">Total Amount</span>
             <span className="text-2xl font-bold text-slate-800">₹{grandTotal.toFixed(2)}</span>
           </div>
           <button 
            onClick={handleSubmit}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-green-600/30 flex items-center gap-2"
           >
             <Save size={20} /> Save
           </button>
        </div>
      </div>

      {/* ADD PARTY MODAL */}
      {showAddPartyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl animate-fade-in my-8 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Add New Party</h3>
                  <p className="text-sm text-slate-500">Quick create for current transaction</p>
                </div>
                <button onClick={() => setShowAddPartyModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
            </div>
            
            <form onSubmit={handleSaveParty} className="p-6 space-y-4">
              {/* Type Selection */}
              <div className="grid grid-cols-2 gap-4">
                  <div 
                    onClick={() => setNewPartyForm({...newPartyForm, type: 'CUSTOMER'})}
                    className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${newPartyForm.type === 'CUSTOMER' ? 'border-green-500 bg-green-50 text-green-700 font-bold' : 'border-slate-200 text-slate-500'}`}
                  >
                      Customer
                  </div>
                  <div 
                    onClick={() => setNewPartyForm({...newPartyForm, type: 'SUPPLIER'})}
                    className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${newPartyForm.type === 'SUPPLIER' ? 'border-orange-500 bg-orange-50 text-orange-700 font-bold' : 'border-slate-200 text-slate-500'}`}
                  >
                      Supplier
                  </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Party Name *</label>
                    <div className="relative">
                        <Building size={16} className="absolute left-3 top-3 text-slate-400"/>
                        <input required className="w-full pl-9 p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="Business Name" value={newPartyForm.name} onChange={e => setNewPartyForm({...newPartyForm, name: e.target.value})} />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mobile No *</label>
                    <div className="relative">
                        <Phone size={16} className="absolute left-3 top-3 text-slate-400"/>
                        <input required className="w-full pl-9 p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="10-digit number" value={newPartyForm.phone} onChange={e => setNewPartyForm({...newPartyForm, phone: e.target.value})} />
                    </div>
                </div>
              </div>

              {/* Tax & Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">GSTIN (Optional)</label>
                    <input className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none uppercase" placeholder="24ABCDE..." value={newPartyForm.gst} onChange={e => setNewPartyForm({...newPartyForm, gst: e.target.value})} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email (Optional)</label>
                    <div className="relative">
                         <Mail size={16} className="absolute left-3 top-3 text-slate-400"/>
                        <input type="email" className="w-full pl-9 p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="email@example.com" value={newPartyForm.email} onChange={e => setNewPartyForm({...newPartyForm, email: e.target.value})} />
                    </div>
                </div>
              </div>

              {/* Address */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Billing Address</label>
                  <textarea className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" rows={2} placeholder="Shop No, Street, Area" value={newPartyForm.address} onChange={e => setNewPartyForm({...newPartyForm, address: e.target.value})} />
              </div>

              <div className="grid grid-cols-3 gap-2">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                    <input className="w-full p-2 border border-slate-200 rounded-lg" value={newPartyForm.city} onChange={e => setNewPartyForm({...newPartyForm, city: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">State</label>
                    <input className="w-full p-2 border border-slate-200 rounded-lg" value={newPartyForm.state} onChange={e => setNewPartyForm({...newPartyForm, state: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Pincode</label>
                    <input className="w-full p-2 border border-slate-200 rounded-lg" value={newPartyForm.pincode} onChange={e => setNewPartyForm({...newPartyForm, pincode: e.target.value})} />
                 </div>
              </div>

              <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setShowAddPartyModal(false)} className="flex-1 py-3 text-slate-600 font-semibold hover:bg-slate-50 rounded-lg">Cancel</button>
                  <button type="submit" className="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/30">Save & Select</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionForm;