import React, { useState } from 'react';
import { api } from '../services/data';
import { Party, PartyType } from '../types';
import { Search, Plus, Phone, MapPin, Wallet, Mail, Building } from 'lucide-react';

const Parties: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | 'CUSTOMER' | 'SUPPLIER'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<{ party: Party, type: 'COLLECT' | 'PAY' } | null>(null);

  // Expanded Form State
  const initialFormState = {
    name: '', 
    type: 'CUSTOMER' as PartyType,
    phone: '',
    email: '',
    gst: '',
    address: '',
    city: '',
    state: 'Gujarat',
    pincode: ''
  };
  const [newParty, setNewParty] = useState(initialFormState);
  const [paymentAmount, setPaymentAmount] = useState('');

  const parties = api.getParties().filter(p => {
    const matchesFilter = filter === 'ALL' || p.type === filter;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.phone.includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

  const handleAddParty = (e: React.FormEvent) => {
    e.preventDefault();
    api.addParty(newParty);
    setShowAddModal(false);
    setNewParty(initialFormState);
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showPaymentModal) return;
    
    api.addPayment({
      partyId: showPaymentModal.party.id,
      amount: parseFloat(paymentAmount),
      date: new Date().toISOString(),
      type: showPaymentModal.type === 'COLLECT' ? 'RECEIVED' : 'PAID'
    });

    setShowPaymentModal(null);
    setPaymentAmount('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Parties (CRM)</h2>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors w-full md:w-auto justify-center"
        >
          <Plus size={18} /> Add New Party
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          {['ALL', 'CUSTOMER', 'SUPPLIER'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === f ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or phone..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {parties.map(party => (
          <div key={party.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
            {/* Status Bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${party.type === 'CUSTOMER' ? 'bg-green-500' : 'bg-orange-500'}`} />
            
            <div className="flex justify-between items-start mb-4 pl-2">
              <div>
                <h3 className="font-bold text-slate-800">{party.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide bg-slate-100 px-2 py-0.5 rounded">{party.type}</span>
                    {party.gst && <span className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">GST: {party.gst}</span>}
                </div>
              </div>
              <div className="text-right">
                <span className={`block font-bold text-lg ${party.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{Math.abs(party.balance)}
                </span>
                <span className="text-xs text-slate-400">{party.balance >= 0 ? 'Receivable' : 'Payable'}</span>
              </div>
            </div>

            <div className="space-y-2 mb-6 pl-2">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Phone size={14} className="text-slate-400" /> {party.phone}
              </div>
              {party.address && (
                <div className="flex items-start gap-2 text-sm text-slate-500">
                  <MapPin size={14} className="mt-0.5 text-slate-400 shrink-0" /> 
                  <span className="line-clamp-1">{party.address}, {party.city}</span>
                </div>
              )}
            </div>

            <button 
              onClick={() => setShowPaymentModal({ 
                party, 
                type: party.type === 'CUSTOMER' ? 'COLLECT' : 'PAY' 
              })}
              className={`w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                party.type === 'CUSTOMER' 
                  ? 'bg-green-50 text-green-700 hover:bg-green-100' 
                  : 'bg-orange-50 text-orange-700 hover:bg-orange-100'
              }`}
            >
              <Wallet size={16} />
              {party.type === 'CUSTOMER' ? 'Collect Payment' : 'Make Payment'}
            </button>
          </div>
        ))}
      </div>

      {/* Detailed Add Party Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl animate-fade-in my-8">
            <div className="p-6 border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-800">Add New Party</h3>
                <p className="text-sm text-slate-500">Enter details for reports & billing</p>
            </div>
            
            <form onSubmit={handleAddParty} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Type Selection */}
              <div className="grid grid-cols-2 gap-4">
                  <div 
                    onClick={() => setNewParty({...newParty, type: 'CUSTOMER'})}
                    className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${newParty.type === 'CUSTOMER' ? 'border-green-500 bg-green-50 text-green-700 font-bold' : 'border-slate-200 text-slate-500'}`}
                  >
                      Customer
                  </div>
                  <div 
                    onClick={() => setNewParty({...newParty, type: 'SUPPLIER'})}
                    className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${newParty.type === 'SUPPLIER' ? 'border-orange-500 bg-orange-50 text-orange-700 font-bold' : 'border-slate-200 text-slate-500'}`}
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
                        <input required className="w-full pl-9 p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="Business Name" value={newParty.name} onChange={e => setNewParty({...newParty, name: e.target.value})} />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mobile No *</label>
                    <div className="relative">
                        <Phone size={16} className="absolute left-3 top-3 text-slate-400"/>
                        <input required className="w-full pl-9 p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="10-digit number" value={newParty.phone} onChange={e => setNewParty({...newParty, phone: e.target.value})} />
                    </div>
                </div>
              </div>

              {/* Tax & Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">GSTIN (Optional)</label>
                    <input className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none uppercase" placeholder="24ABCDE..." value={newParty.gst} onChange={e => setNewParty({...newParty, gst: e.target.value})} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email (Optional)</label>
                    <div className="relative">
                         <Mail size={16} className="absolute left-3 top-3 text-slate-400"/>
                        <input type="email" className="w-full pl-9 p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="email@example.com" value={newParty.email} onChange={e => setNewParty({...newParty, email: e.target.value})} />
                    </div>
                </div>
              </div>

              {/* Address */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Billing Address</label>
                  <textarea className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none" rows={2} placeholder="Shop No, Street, Area" value={newParty.address} onChange={e => setNewParty({...newParty, address: e.target.value})} />
              </div>

              <div className="grid grid-cols-3 gap-2">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                    <input className="w-full p-2 border border-slate-200 rounded-lg" value={newParty.city} onChange={e => setNewParty({...newParty, city: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">State</label>
                    <input className="w-full p-2 border border-slate-200 rounded-lg" value={newParty.state} onChange={e => setNewParty({...newParty, state: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Pincode</label>
                    <input className="w-full p-2 border border-slate-200 rounded-lg" value={newParty.pincode} onChange={e => setNewParty({...newParty, pincode: e.target.value})} />
                 </div>
              </div>

            </form>

            <div className="p-4 border-t border-slate-100 flex gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 text-slate-600 font-semibold hover:bg-slate-50 rounded-lg">Cancel</button>
                <button type="button" onClick={handleAddParty} className="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/30">Save Party Details</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
            <h3 className="text-xl font-bold mb-1">
              {showPaymentModal.type === 'COLLECT' ? 'Collect Payment' : 'Record Payment'}
            </h3>
            <p className="text-sm text-slate-500 mb-6">Party: <span className="font-semibold text-slate-800">{showPaymentModal.party.name}</span></p>
            
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
                <input 
                  type="number" 
                  required 
                  autoFocus
                  className="w-full p-3 border border-slate-300 rounded-lg text-lg font-semibold" 
                  placeholder="0.00"
                  value={paymentAmount} 
                  onChange={e => setPaymentAmount(e.target.value)} 
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowPaymentModal(null)} className="flex-1 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                <button type="submit" className={`flex-1 py-2 text-white rounded-lg ${showPaymentModal.type === 'COLLECT' ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-600 hover:bg-orange-700'}`}>
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Parties;