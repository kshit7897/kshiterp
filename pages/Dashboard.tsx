import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api } from '../services/data';
import { ArrowUpRight, ArrowDownLeft, AlertCircle, DollarSign, ReceiptText } from 'lucide-react';

const Dashboard: React.FC = () => {
  const stats = api.getDashboardStats();
  const chartData = api.getChartData();
  const recentTxns = api.getInvoices(5);

  const StatCard = ({ title, value, icon, colorClass, subtext }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-slate-100 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {subtext && <p className="text-xs text-slate-400 mt-2">{subtext}</p>}
      </div>
      <div className={`p-3 rounded-lg ${colorClass}`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <span className="text-sm text-slate-500">{new Date().toLocaleDateString()}</span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Sales" 
          value={`₹${stats.totalSales.toLocaleString()}`} 
          icon={<ArrowUpRight size={24} className="text-blue-600" />} 
          colorClass="bg-blue-50"
        />
        <StatCard 
          title="Total Purchase" 
          value={`₹${stats.totalPurchase.toLocaleString()}`} 
          icon={<ArrowDownLeft size={24} className="text-purple-600" />} 
          colorClass="bg-purple-50"
        />
        <StatCard 
          title="Receivables" 
          value={`₹${stats.receivables.toLocaleString()}`} 
          icon={<DollarSign size={24} className="text-green-600" />} 
          colorClass="bg-green-50"
          subtext="Amount to collect"
        />
        <StatCard 
          title="Low Stock Items" 
          value={stats.lowStockCount} 
          icon={<AlertCircle size={24} className="text-red-600" />} 
          colorClass="bg-red-50"
          subtext="Needs attention"
        />
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">Sales vs Purchase Overview</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `₹${value/1000}k`} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                cursor={{ fill: '#f1f5f9' }}
              />
              <Legend iconType="circle" />
              <Bar dataKey="Sale" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={32} />
              <Bar dataKey="Purchase" fill="#9333ea" radius={[4, 4, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">Recent Transactions</h3>
          <button className="text-sm text-blue-600 font-medium hover:underline">View All</button>
        </div>
        
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm">
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Party</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Mode</th>
                <th className="p-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTxns.map(txn => (
                <tr key={txn.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-sm text-slate-600">{new Date(txn.date).toLocaleDateString()}</td>
                  <td className="p-4 text-sm font-medium text-slate-800">{txn.partyName}</td>
                  <td className="p-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${txn.type === 'SALE' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                      {txn.type}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-500">{txn.paymentMode}</td>
                  <td className={`p-4 text-sm font-bold text-right ${txn.type === 'SALE' ? 'text-green-600' : 'text-red-600'}`}>
                    {txn.type === 'SALE' ? '+' : '-'} ₹{txn.totalAmount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards Stack */}
        <div className="md:hidden p-4 space-y-3">
          {recentTxns.map(txn => (
            <div key={txn.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${txn.type === 'SALE' ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
                  <ReceiptText size={18} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">{txn.partyName}</h4>
                  <p className="text-xs text-slate-500">{new Date(txn.date).toLocaleDateString()} • {txn.paymentMode}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`block font-bold text-sm ${txn.type === 'SALE' ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{txn.totalAmount}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">{txn.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;