"use client";

import { Transaction } from "@/types/transaction";
import { Plus, Minus, Calendar, Tag, Trash2, ArrowUpRight, ArrowDownRight, X, Edit2 } from "lucide-react";
import { useState, useEffect } from "react";

export function Dashboard({ 
  transactions, 
  onDelete,
  onEdit
}: { 
  transactions: Transaction[], 
  onDelete: (id: string) => void,
  onEdit: (tx: Transaction) => void
}) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  // Current month/year as default
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Month names in Bengali
  const monthNames = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
  ];

  // Filter transactions for selected month/year
  const filteredTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
  });

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const balance = totalIncome - totalExpense;

  const sorted = [...filteredTransactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Generate years (last 5 years)
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

  if (!isMounted) return <div className="h-40 flex items-center justify-center text-slate-400">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-4">
      {/* Month Selector */}
      <div className="flex gap-2 mb-2 overflow-x-auto pb-1 scrollbar-hide">
        <select 
          value={selectedMonth} 
          onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
          className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-violet-500"
        >
          {monthNames.map((name, i) => (
            <option key={i} value={i}>{name}</option>
          ))}
        </select>
        <select 
          value={selectedYear} 
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-violet-500"
        >
          {years.map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <div className="bg-gradient-to-br from-violet-600 via-violet-500 to-fuchsia-500 p-4 rounded-2xl shadow-md shadow-violet-200/50 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-fuchsia-400/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 pointer-events-none"></div>

        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-violet-100 text-[10px] font-bold uppercase tracking-wider mb-1">
              {monthNames[selectedMonth]} মাসের ব্যালেন্স
            </h2>
            <div className={`text-3xl font-light tracking-tight leading-none ${balance < 0 ? 'text-rose-200' : 'text-white'}`}>
              {balance < 0 ? '-' : ''}৳<span className="font-semibold">{Math.abs(balance).toFixed(2)}</span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2 text-right border-l border-white/10 pl-4">
            <div>
              <div className="text-violet-100 text-[9px] font-bold uppercase tracking-wider flex items-center justify-end gap-1.5 mb-0.5">
                 আয় <ArrowDownRight className="w-2.5 h-2.5 text-emerald-300" />
              </div>
              <div className="text-xs font-semibold leading-none drop-shadow-sm">৳{totalIncome.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-violet-100 text-[9px] font-bold uppercase tracking-wider flex items-center justify-end gap-1.5 mb-0.5">
                 খরচ <ArrowUpRight className="w-2.5 h-2.5 text-rose-300" />
              </div>
              <div className="text-xs font-semibold leading-none drop-shadow-sm">৳{totalExpense.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2">সাম্প্রতিক লেনদেন</h3>
        {sorted.length === 0 ? (
          <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
            <p className="text-sm">কোনো লেনদেন নেই। হিসাব যোগ করুন বা রিসিপ্ট স্ক্যান করুন।</p>
          </div>
        ) : null}
        
        {sorted.map(tx => (
          <div key={tx.id} className="relative group bg-white p-3 sm:px-4 sm:py-3.5 rounded-xl shadow-sm flex items-center justify-between border border-slate-100 hover:border-violet-200 hover:shadow-md transition-all sm:pr-14">
            <div className="flex flex-col min-w-0 pr-4 sm:pr-6 w-full cursor-pointer" onClick={() => onEdit(tx)}>
              <div className="flex items-center gap-2 mb-0.5">
                <h4 className="font-semibold text-slate-900 truncate text-sm sm:text-base">
                  {tx.description || tx.category || "লেনদেন"}
                </h4>
                {tx.imageUrl && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImage(tx.imageUrl!);
                    }}
                    className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 bg-violet-50 text-violet-600 border border-violet-100 rounded hover:bg-violet-100 transition-colors"
                  >
                    স্ক্যান করা
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-600 truncate max-w-[120px] sm:max-w-[200px]">{tx.category}</span>
                <div className="w-1 h-1 rounded-full bg-slate-300 shrink-0"></div>
                <span className="shrink-0">{tx.date}</span>
              </div>
            </div>
            
            <div className={`shrink-0 font-bold text-sm sm:text-base cursor-pointer mr-6 sm:mr-8 ${tx.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`} onClick={() => onEdit(tx)}>
              {tx.type === 'income' ? '+' : '-'}৳{tx.amount.toFixed(2)}
            </div>

            <div className="absolute right-2 sm:right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(tx);
                }}
                className="p-1.5 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-200 shadow-sm"
                title="এডিট"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(tx.id);
                }}
                className="p-1.5 bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-100 shadow-sm"
                title="ডিলিট"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedImage && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="relative max-w-3xl w-full flex flex-col items-center gap-4">
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute top-0 right-0 -translate-y-12 bg-white/10 hover:bg-white/20 backdrop-blur text-white p-2 rounded-full transition-colors"
              title="বন্ধ করুন"
            >
              <X className="w-6 h-6" />
            </button>
            <img 
              src={selectedImage} 
              alt="Receipt" 
              className="w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
            <button 
              onClick={() => setSelectedImage(null)}
              className="mt-4 px-8 py-3 bg-white text-slate-900 rounded-full font-bold shadow-xl hover:bg-slate-100 transition-all flex items-center gap-2"
            >
              <X className="w-4 h-4" /> ফিরে যান (Back)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
