import React, { useState } from 'react';
import { api } from '../services/data';
import { UnitType } from '../types';
import { Package, Search, AlertCircle } from 'lucide-react';

const Inventory: React.FC = () => {
  const [items, setItems] = useState(api.getItems());
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Inventory</h2>
        <div className="relative w-full max-w-xs hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      {/* Mobile Search */}
      <div className="md:hidden">
        <input
            type="text"
            placeholder="Search products..."
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-sm">
              <th className="p-4 font-medium">Item Name</th>
              <th className="p-4 font-medium">Unit</th>
              <th className="p-4 font-medium text-right">Purchase Rate</th>
              <th className="p-4 font-medium text-right">Sale Rate</th>
              <th className="p-4 font-medium text-right">Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.map(item => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 text-sm font-medium text-slate-800">{item.name}</td>
                <td className="p-4 text-sm text-slate-500">
                  <span className="bg-slate-100 px-2 py-1 rounded text-xs">{item.unit}</span>
                </td>
                <td className="p-4 text-sm text-right">₹{item.purchaseRate}</td>
                <td className="p-4 text-sm text-right">₹{item.saleRate}</td>
                <td className="p-4 text-sm text-right">
                  <span className={`font-bold ${item.stock < 10 ? 'text-red-600 flex items-center justify-end gap-1' : 'text-slate-700'}`}>
                    {item.stock < 10 && <AlertCircle size={14} />}
                    {item.stock}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden grid grid-cols-1 gap-4">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-slate-800">{item.name}</h3>
              <span className={`text-xs font-bold px-2 py-1 rounded ${item.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                {item.stock} {item.unit}
              </span>
            </div>
            
            {item.stock < 10 && (
              <p className="text-xs text-red-600 mb-3 flex items-center gap-1">
                <AlertCircle size={12} /> Low Stock Alert
              </p>
            )}

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Purchase</p>
                <p className="font-medium text-slate-700">₹{item.purchaseRate}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase">Sale</p>
                <p className="font-medium text-slate-700">₹{item.saleRate}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Inventory;