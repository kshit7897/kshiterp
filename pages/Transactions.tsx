import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/data';
import { Plus, ArrowUpRight, ArrowDownLeft, Search } from 'lucide-react';

const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const invoices = api.getInvoices();

  const filteredInvoices = invoices.filter(inv => 
    inv.partyName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Transactions</h2>
        <div className="flex gap-2">
             <button 
              onClick={() => navigate('/transaction/new')}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
            >
              <ArrowUpRight size={18} /> New Sale
            </button>
            <button 
              onClick={() => navigate('/transaction/new')}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
            >
              <ArrowDownLeft size={18} /> Purchase
            </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by Party or Invoice No..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
      </div>

      {/* List */}
      <div className="space-y-3">
          {filteredInvoices.map(inv => (
             <div key={inv.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-4">
                   <div className={`p-3 rounded-full shrink-0 ${inv.type === 'SALE' ? 'bg-green-50 text-green-600' : 'bg-purple-50 text-purple-600'}`}>
                      {inv.type === 'SALE' ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-800">{inv.partyName}</h4>
                      <p className="text-xs text-slate-500 mt-1">
                          #{inv.invoiceNo} • {new Date(inv.date).toLocaleDateString()}
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600">{inv.paymentMode}</span>
                   </div>
                </div>
                
                <div className="text-right md:min-w-[120px] pl-14 md:pl-0">
                    <span className={`block text-lg font-bold ${inv.type === 'SALE' ? 'text-green-600' : 'text-slate-700'}`}>
                        ₹{inv.totalAmount}
                    </span>
                    <button className="text-xs text-blue-600 font-medium hover:underline mt-1">View Details</button>
                </div>
             </div>
          ))}

          {filteredInvoices.length === 0 && (
             <div className="text-center py-10 text-slate-500">
                No transactions found.
             </div>
          )}
      </div>
    </div>
  );
};

export default Transactions;