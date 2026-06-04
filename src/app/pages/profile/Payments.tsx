'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Filter, Download, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';

const transactions = [
  { id: 'TXN-001', type: 'payment', description: 'Booking: Luxury Villa - Galle', amount: -45000, date: 'Mar 15, 2026', status: 'completed', method: 'Card ····4242' },
  { id: 'TXN-002', type: 'earning', description: 'Payout: Modern Apartment - Colombo', amount: +14250, date: 'Mar 10, 2026', status: 'completed', method: 'Bank Transfer' },
  { id: 'TXN-003', type: 'payment', description: 'Booking: Premium SUV - 3 Days', amount: -54000, date: 'Mar 5, 2026', status: 'completed', method: 'Card ····4242' },
  { id: 'TXN-004', type: 'earning', description: 'Payout: Cozy Beach House - Bentota', amount: +23750, date: 'Feb 28, 2026', status: 'completed', method: 'Bank Transfer' },
  { id: 'TXN-005', type: 'payment', description: 'Booking: Bridal Hair & Makeup', amount: -15000, date: 'Feb 20, 2026', status: 'pending', method: 'Card ····4242' },
  { id: 'TXN-006', type: 'refund', description: 'Refund: Science O/L Tuition (cancelled)', amount: +1800, date: 'Feb 15, 2026', status: 'completed', method: 'Card ····4242' },
  { id: 'TXN-007', type: 'payment', description: 'Booking: Bespoke Suit Tailoring', amount: -12000, date: 'Feb 10, 2026', status: 'failed', method: 'Card ····8899' },
];

const StatusBadge = ({ status }: { status: string }) => {
  if (status === 'completed') return (
    <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
      <CheckCircle className="h-3 w-3" /> Completed
    </span>
  );
  if (status === 'pending') return (
    <span className="inline-flex items-center gap-1 text-xs text-yellow-700 bg-yellow-50 px-2.5 py-1 rounded-full">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2.5 py-1 rounded-full">
      <XCircle className="h-3 w-3" /> Failed
    </span>
  );
};

export default function Payments() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const filtered = filter === 'all' ? transactions : transactions.filter((t) => t.type === filter);

  const downloadReceipt = (txn: typeof transactions[0]) => {
    // Create a simple receipt HTML
    const receiptHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${txn.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { color: #10b981; font-size: 24px; font-weight: bold; }
            .detail { display: flex; justify-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .total { font-size: 20px; font-weight: bold; margin-top: 20px; padding-top: 20px; border-top: 2px solid #333; }
            .status { display: inline-block; padding: 5px 15px; border-radius: 20px; font-size: 12px; }
            .completed { background: #dcfce7; color: #166534; }
            .pending { background: #fef9c3; color: #854d0e; }
            .failed { background: #fee2e2; color: #991b1b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">SLbooking</div>
            <p style="color: #666; margin-top: 10px;">Transaction Receipt</p>
          </div>
          <div class="detail"><span>Transaction ID:</span><span>${txn.id}</span></div>
          <div class="detail"><span>Date:</span><span>${txn.date}</span></div>
          <div class="detail"><span>Description:</span><span>${txn.description}</span></div>
          <div class="detail"><span>Payment Method:</span><span>${txn.method}</span></div>
          <div class="detail">
            <span>Status:</span>
            <span class="status ${txn.status}">${txn.status.toUpperCase()}</span>
          </div>
          <div class="total">
            <div class="detail" style="border:none;">
              <span>Amount:</span>
              <span style="color: ${txn.amount > 0 ? '#059669' : '#dc2626'};">
                ${txn.amount > 0 ? '+' : ''}Rs ${Math.abs(txn.amount).toLocaleString()}
              </span>
            </div>
          </div>
          <p style="text-align: center; color: #999; margin-top: 40px; font-size: 12px;">
            Thank you for using SLbooking<br/>
            Generated on: ${new Date().toLocaleString()}
          </p>
        </body>
      </html>
    `;
    
    // Create blob and download
    const blob = new Blob([receiptHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SLbooking-Receipt-${txn.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header with animated gradient background */}
        <div className="relative mb-10 overflow-hidden rounded-3xl p-8" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)' }}>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-white">
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <FileText className="h-10 w-10" />
                Transaction History
              </h1>
              <p className="text-white/90 text-lg">View and download all your payment receipts</p>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white border border-border rounded-3xl shadow-xl overflow-hidden">
          <div className="px-8 py-6 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">All Transactions</h3>
              <p className="text-sm text-muted-foreground mt-1">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''} found</p>
            </div>
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="text-sm border-2 border-border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white font-medium transition-all"
              >
                <option value="all">All Transactions</option>
                <option value="payment">Payments Only</option>
                <option value="earning">Earnings Only</option>
                <option value="refund">Refunds Only</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-border">
            {filtered.map((txn, idx) => (
              <div 
                key={txn.id} 
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-all group"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                {/* Icon */}
                <div className={`p-3.5 rounded-2xl flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform ${
                  txn.type === 'earning' ? 'bg-gradient-to-br from-green-50 to-green-100' : 
                  txn.type === 'refund' ? 'bg-gradient-to-br from-blue-50 to-blue-100' : 
                  'bg-gradient-to-br from-red-50 to-red-100'
                }`}>
                  {txn.type === 'earning' ? (
                    <ArrowDownLeft className="h-5 w-5 text-green-600" />
                  ) : txn.type === 'refund' ? (
                    <ArrowDownLeft className="h-5 w-5 text-blue-600" />
                  ) : (
                    <ArrowUpRight className="h-5 w-5 text-red-500" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-base mb-1">{txn.description}</p>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="font-mono">{txn.id}</span>
                    <span>•</span>
                    <span>{txn.date}</span>
                    <span>•</span>
                    <span>{txn.method}</span>
                  </div>
                </div>

                {/* Amount & Actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full sm:w-auto">
                  <div className="text-left sm:text-right">
                    <p className={`text-2xl font-bold mb-1 ${txn.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {txn.amount > 0 ? '+' : ''}Rs {Math.abs(txn.amount).toLocaleString()}
                    </p>
                    <StatusBadge status={txn.status} />
                  </div>
                  
                  {/* Download Receipt Button */}
                  <button
                    onClick={() => downloadReceipt(txn)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 text-sm font-semibold whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" />
                    Receipt
                  </button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-20">
                <FileText className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground text-lg">No transactions found</p>
                <p className="text-sm text-muted-foreground/60 mt-2">Try changing the filter</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}