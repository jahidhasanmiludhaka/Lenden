"use client";

import { useState, useEffect } from "react";
import { Transaction } from "@/types/transaction";
import { Plus, Minus, X, Check } from "lucide-react";

export function TransactionModal({ 
  onSave, 
  onClose,
  initialData
}: { 
  onSave: (tx: Omit<Transaction, "id" | "createdAt" | "imageUrl"> & { id?: string }) => void;
  onClose: () => void;
  initialData?: Transaction | null;
}) {
  const [type, setType] = useState<'income' | 'expense'>(initialData?.type || 'expense');
  const [amount, setAmount] = useState(initialData?.amount?.toString() || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState(initialData?.description || "");

  const [customCategories, setCustomCategories] = useState<{income: string[], expense: string[]}>({
    income: ["Job Salary", "Business Profit", "Investment Return", "Salary", "Business", "Gift", "Cash In", "Other Income"],
    expense: ["Personal Expense", "Family Expense", "Business Expense", "Food & Dining", "Transport", "Shopping", "Utility", "Send Money", "Entertainment", "Health", "Other Expense"]
  });
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("lenden-categories");
    if (saved) {
      try {
        setCustomCategories(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse categories");
      }
    }
  }, []);

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    const updated = {
      ...customCategories,
      [type]: [newCategoryName.trim(), ...customCategories[type as 'income'|'expense']]
    };
    setCustomCategories(updated);
    localStorage.setItem("lenden-categories", JSON.stringify(updated));
    setCategory(newCategoryName.trim());
    setNewCategoryName("");
    setShowAddCategory(false);
  };

  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType);
    setCategory("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    
    onSave({
      type,
      amount: Number(amount),
      merchant: "", 
      category: category || "General",
      currency: "BDT",
      date,
      description,
      ...(initialData ? { id: initialData.id } : {})
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-t-[24px] sm:rounded-[24px] w-full max-w-md overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">{initialData ? "হিসাব পাল্টান" : "নতুন এন্ট্রি"}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex-1 py-1.5 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${type === 'expense' ? 'bg-rose-500 text-white shadow-md shadow-rose-200' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-900'}`}
            >
              <Minus className="w-4 h-4" /> খরচ
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex-1 py-1.5 text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${type === 'income' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-900'}`}
            >
              <Plus className="w-4 h-4" /> আয়
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">কত টাকা</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">৳</span>
              <input 
                type="number" 
                step="0.01"
                required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow bg-slate-50 focus:bg-white text-base font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">কোন খাতে</label>
              {!showAddCategory ? (
                <div className="relative">
                  <select 
                    required
                    value={category}
                    onChange={e => {
                      if (e.target.value === "ADD_NEW") setShowAddCategory(true);
                      else setCategory(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow bg-slate-50 focus:bg-white appearance-none text-sm"
                  >
                    <option value="" disabled>সিলেক্ট করুন</option>
                    {customCategories[type].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="ADD_NEW" className="text-violet-600 font-bold">+ অ্যাড নিউ</option>
                  </select>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input 
                    type="text"
                    autoFocus
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    placeholder="নাম"
                    className="w-full px-2 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button 
                    type="button"
                    onClick={handleAddCategory}
                    className="px-2 bg-violet-600 text-white rounded-lg text-xs"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowAddCategory(false)}
                    className="px-2 bg-slate-200 text-slate-600 rounded-lg text-xs"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">কবে</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow bg-slate-50 focus:bg-white text-slate-700 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">বিস্তারিত</label>
            <input 
              type="text" 
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="যেমন: দুপুরের খাবার"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow bg-slate-50 focus:bg-white text-sm"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-violet-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-violet-700 transition-colors mt-2 shadow-md shadow-violet-200"
          >
            {initialData ? "সেভ করুন" : "যোগ করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}
