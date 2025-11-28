import React, { useState } from 'react';
import { api } from '../services/data';
import { LedgerEntry } from '../types';
import { FileText, Download, Calendar, Search } from 'lucide-react';

const Reports: React.FC = () => {
  const [selectedPartyId, setSelectedPartyId] = useState('');
  const [reportType, setReportType] = useState<'LEDGER' | 'STOCK' | 'OUTSTANDING'>('LEDGER');
  const [ledgerData, setLedgerData] = useState<LedgerEntry[]>([]);
  
  const parties = api.getParties();
  const selectedParty = parties.find(p => p.id === selectedPartyId);

  const generateReport = () => {
    if (!selectedPartyId) return;
    
    // In a real app, dates would be passed here
    if (reportType === 'LEDGER') {
        const data = api.getPartyLedger(selectedPartyId);
        setLedgerData(data);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Reports Center</h2>
      
      {/* Configuration Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Report Type</label>
                <select 
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value as any)}
                >
                    <option value="LEDGER">Party Ledger</option>
                    <option value="OUTSTANDING">Outstanding</option>
                    <option value="STOCK">Stock Summary</option>
                </select>
            </div>
            
            {(reportType === 'LEDGER') && (
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Select Party</label>
                    <div className="relative">
                        <select 
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg appearance-none"
                            value={selectedPartyId}
                            onChange={(e) => setSelectedPartyId(e.target.value)}
                        >
                            <option value="">-- Select Party --</option>
                            {parties.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                        <Search size={16} className="absolute right-3 top-3 text-slate-400 pointer-events-none"/>
                    </div>
                </div>
            )}

            <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Actions</label>
                 <button 
                    onClick={generateReport}
                    disabled={reportType === 'LEDGER' && !selectedPartyId}
                    className="w-full bg-blue-600 text-white p-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                     Generate View
                 </button>
            </div>
         </div>
      </div>
      
      {/* Report Output Area */}
      {ledgerData.length > 0 && reportType === 'LEDGER' && selectedParty && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-lg text-slate-800">Ledger Account</h3>
                    <p className="text-sm text-slate-500">{selectedParty.name} ({selectedParty.type})</p>
                </div>
                <button 
                    onClick={() => window.print()} 
                    className="text-blue-600 flex items-center gap-2 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-sm font-medium"
                >
                    <Download size={16} /> Print/PDF
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                            <th className="p-4 whitespace-nowrap">Date</th>
                            <th className="p-4">Particulars</th>
                            <th className="p-4">Type</th>
                            <th className="p-4 text-right">Debit</th>
                            <th className="p-4 text-right">Credit</th>
                            <th className="p-4 text-right">Balance</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {ledgerData.map((entry) => (
                            <tr key={entry.id} className="hover:bg-slate-50">
                                <td className="p-4 whitespace-nowrap text-slate-500">{new Date(entry.date).toLocaleDateString()}</td>
                                <td className="p-4 font-medium text-slate-800">{entry.description}</td>
                                <td className="p-4">
                                    <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${entry.type === 'INVOICE' ? 'bg-purple-50 text-purple-700' : 'bg-green-50 text-green-700'}`}>
                                        {entry.type}
                                    </span>
                                </td>
                                <td className="p-4 text-right font-medium text-slate-600">{entry.debit > 0 ? `₹${entry.debit}` : '-'}</td>
                                <td className="p-4 text-right font-medium text-slate-600">{entry.credit > 0 ? `₹${entry.credit}` : '-'}</td>
                                <td className={`p-4 text-right font-bold ${entry.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {entry.balance >= 0 ? '' : ''} ₹{Math.abs(entry.balance)} {entry.balance >= 0 ? 'Dr' : 'Cr'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                         <tr>
                             <td colSpan={5} className="p-4 text-right">Closing Balance</td>
                             <td className={`p-4 text-right ${ledgerData[ledgerData.length-1].balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                 ₹{Math.abs(ledgerData[ledgerData.length-1].balance)}
                             </td>
                         </tr>
                    </tfoot>
                </table>
            </div>
        </div>
      )}

      {/* Empty State */}
      {ledgerData.length === 0 && (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <FileText className="mx-auto text-slate-300 mb-2" size={48} />
              <p className="text-slate-500">Select parameters to generate a report.</p>
          </div>
      )}
    </div>
  );
};

export default Reports;