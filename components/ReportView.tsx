import { Transaction } from "@/types/transaction";
import { Download, Sparkles, Loader2, ArrowUpRight, ArrowDownRight, RefreshCw, X } from "lucide-react";
import { useState, useEffect } from "react";
import { generateFinancialAdvice } from "@/lib/gemini";

export function ReportView({ transactions }: { transactions: Transaction[] }) {
  const [advice, setAdvice] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());

  const monthNames = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
  ];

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
    
  const netBalance = totalIncome - totalExpense;

  const handleDownloadCSV = () => {
    const headers = ["কবে", "ধরন", "খাত", "বিবরণ", "টাকা", "মুদ্রা"];
    const csvContent = [
      headers.join(","),
      ...filteredTransactions.map(t => 
        `${t.date},${t.type},"${t.category}","${t.description?.replace(/"/g, '""') || ''}",${t.amount},${t.currency || 'BDT'}`
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Lenden_Report_${monthNames[selectedMonth]}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAdvice = async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await generateFinancialAdvice(filteredTransactions);
      setAdvice(result);
    } catch (err) {
      setError("পরামর্শ তৈরি করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsLoading(false);
    }
  };

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

  if (!isMounted) return <div className="h-40 flex items-center justify-center text-slate-400">লোডিং...</div>;

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex gap-2 mb-2">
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

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Download className="w-5 h-5 text-violet-500" />
          ডাটা এক্সপোর্ট ({monthNames[selectedMonth]})
        </h2>
        <p className="text-sm text-slate-500 mb-4 leading-relaxed">
          আপনার পুরো হিসাবের হিস্টোরি স্প্রেডশিট হিসেবে সেভ করুন।
        </p>
        <button 
          onClick={handleDownloadCSV}
          className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <Download className="w-4 h-4" /> এক্সপোর্ট করুন (CSV)
        </button>
      </div>

      <div className="bg-gradient-to-br from-violet-50 to-fuchsia-50 p-5 rounded-2xl border border-violet-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10">
          <Sparkles className="w-24 h-24 text-violet-600" />
        </div>
        
        <h2 className="font-semibold text-slate-800 mb-2 flex items-center gap-2 relative z-10">
          <Sparkles className="w-5 h-5 text-violet-500" />
          AI পরামর্শদাতা
        </h2>
        <p className="text-sm text-slate-600 mb-5 relative z-10">
          আপনার সাম্প্রতিক লেনদেনের উপর ভিত্তি করে একটু বুদ্ধি-পরামর্শ নিন।
        </p>
        
        {advice ? (
          <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-white shadow-sm relative z-10 mb-4">
            <h3 className="text-xs font-bold text-violet-800 uppercase tracking-wider mb-3">পরামর্শ</h3>
            <ul className="space-y-3">
              {advice.split('\n').filter(line => line.trim() && line.startsWith('-')).map((item, i) => (
                <li key={i} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2">
                  <span className="text-violet-500 mt-0.5">•</span>
                  <span>{item.replace(/^- /, '')}</span>
                </li>
              ))}
            </ul>
            {advice.split('\n').some(line => !line.trim() || !line.startsWith('-')) && (
               <p className="text-sm text-slate-700 leading-relaxed mt-3">
                  {advice.split('\n').filter(line => line.trim() && !line.startsWith('-')).join(' ')}
               </p>
            )}
            
            <button 
              onClick={() => setAdvice("")} 
              className="mt-4 text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3 h-3" /> রিফ্রেশ
            </button>
          </div>
        ) : (
          <button 
            onClick={getAdvice}
            disabled={isLoading || transactions.length === 0}
            className="w-full bg-violet-600 text-white py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed relative z-10 shadow-md shadow-violet-200"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isLoading ? "পরামর্শ খোঁজা হচ্ছে..." : "AI থেকে জেনে নিন"}
          </button>
        )}
        
        {error && <p className="text-xs text-rose-500 mt-3 font-medium relative z-10">{error}</p>}
        {transactions.length === 0 && !advice && <p className="text-xs text-slate-500 mt-3 font-medium relative z-10">পরামর্শের জন্য আগে লেনদেন যোগ করুন।</p>}
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
             <ArrowDownRight className="w-3.5 h-3.5 text-emerald-500" /> আয়
          </div>
          <p className="text-lg font-bold text-slate-800">৳{totalIncome.toFixed(2)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
             <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" /> খরচ
          </div>
          <p className="text-lg font-bold text-slate-800">৳{totalExpense.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
