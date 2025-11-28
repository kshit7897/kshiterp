import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Invoice } from '../types';
import { api } from '../services/data';
import { ArrowLeft, Printer, Download } from 'lucide-react';

const InvoicePreview: React.FC = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const invoice = state?.invoice as Invoice;
  const company = api.getCompanyProfile();

  // Scaling state for mobile
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!invoice) navigate('/');

    const handleResize = () => {
      // A4 width is approx 794px at 96 DPI.
      // If screen < 820px (giving some padding), scale down.
      const screenWidth = window.innerWidth;
      if (screenWidth < 820) {
        // Calculate scale to fit width minus some margin (32px)
        const newScale = (screenWidth - 32) / 794;
        setScale(newScale);
      } else {
        setScale(1);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [invoice, navigate]);

  if (!invoice) return null;

  const handleDownloadPDF = () => {
    const element = document.getElementById('invoice-content');
    const opt = {
      margin: 0,
      filename: `${invoice.invoiceNo}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // Check if html2pdf is loaded
    if ((window as any).html2pdf) {
      (window as any).html2pdf().set(opt).from(element).save();
    } else {
      alert("PDF library loading. Please try printing using browser dialog.");
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-slate-500/10 flex flex-col items-center py-8">
      {/* Actions Toolbar */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-white px-6 py-3 rounded-full shadow-xl z-50 flex gap-4 print:hidden">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-100 rounded-full text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <div className="h-6 w-px bg-slate-200 self-center"></div>
        <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600">
          <Printer size={18} /> Print
        </button>
        <button onClick={handleDownloadPDF} className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600">
          <Download size={18} /> PDF
        </button>
      </div>

      {/* A4 Container Wrapper for Scaling */}
      <div 
        style={{ 
          transform: `scale(${scale})`, 
          transformOrigin: 'top center',
          marginBottom: `${(794 * 1.414 * (scale - 1))}px` // Adjust margin to prevent overlap
        }}
        className="transition-transform duration-200 ease-out mt-12"
      >
        {/* Actual A4 Page */}
        <div 
          id="invoice-content"
          className="w-[210mm] min-h-[297mm] bg-white shadow-2xl p-12 text-slate-800 relative mx-auto"
        >
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-800 pb-8 mb-8">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900">{company.name}</h1>
              <p className="text-sm text-slate-500 mt-2 max-w-[300px]">{company.address}</p>
              <p className="text-sm text-slate-500 mt-1">GSTIN: {company.gst}</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-slate-400 uppercase tracking-widest">
                {invoice.paymentMode === 'CASH' ? 'CASH MEMO' : 'TAX INVOICE'}
              </h2>
              <div className="mt-4 space-y-1">
                <p className="font-semibold text-lg">#{invoice.invoiceNo}</p>
                <p className="text-slate-500 text-sm">Date: {new Date(invoice.date).toLocaleDateString()}</p>
                {invoice.dueDate && (
                  <p className="text-red-500 text-sm font-medium">Due Date: {new Date(invoice.dueDate).toLocaleDateString()}</p>
                )}
              </div>
            </div>
          </div>

          {/* Party Details */}
          <div className="mb-10 p-6 bg-slate-50 rounded-lg border border-slate-100">
             <p className="text-xs font-bold text-slate-400 uppercase mb-2">Bill To</p>
             <h3 className="text-xl font-bold">{invoice.partyName}</h3>
             <p className="text-sm text-slate-600 mt-1">ID: {invoice.partyId}</p>
          </div>

          {/* Table */}
          <table className="w-full text-left mb-8">
            <thead>
              <tr className="border-b-2 border-slate-800 text-xs font-bold uppercase tracking-wider">
                <th className="py-3">Item Description</th>
                <th className="py-3 text-right">Qty</th>
                <th className="py-3 text-right">Rate</th>
                <th className="py-3 text-right">Disc %</th>
                <th className="py-3 text-right">Tax %</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-4 font-medium">{item.itemName}</td>
                  <td className="py-4 text-right">{item.qty}</td>
                  <td className="py-4 text-right">{item.rate}</td>
                  <td className="py-4 text-right text-slate-500">{item.discountPercent}%</td>
                  <td className="py-4 text-right text-slate-500">{item.taxPercent}%</td>
                  <td className="py-4 text-right font-bold">₹{item.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Total */}
          <div className="flex justify-end border-t-2 border-slate-800 pt-6">
            <div className="w-64 space-y-3">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span>₹{(invoice.totalAmount * 0.9).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-600">
                <span>Total Tax</span>
                <span>₹{(invoice.totalAmount * 0.1).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-slate-900 pt-3 border-t border-slate-200">
                <span>Grand Total</span>
                <span>₹{invoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="absolute bottom-12 left-12 right-12 text-center text-xs text-slate-400">
             <p>Thank you for your business!</p>
             <p className="mt-2">Terms & Conditions Apply. Computer generated invoice.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;