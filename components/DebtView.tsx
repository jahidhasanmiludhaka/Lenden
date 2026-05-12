import { useState, useEffect } from "react";
import { HandCoins, Plus, ArrowRight, ArrowLeft, Check, X, ShieldAlert, Edit2, Trash2 } from "lucide-react";

export interface Debt {
  id: string;
  type: 'borrow' | 'lend';
  person: string;
  amount: number;
  remainingAmount: number;
  date: string;
  description: string;
  createdAt: number;
}

export function DebtView({ 
  onAddTransaction 
}: { 
  onAddTransaction: (tx: any) => void 
}) {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'owe' | 'owed'>('owe');
  
  const [isAdding, setIsAdding] = useState(false);
  const [newDebt, setNewDebt] = useState<Partial<Debt>>({ type: 'borrow', date: new Date().toISOString().split('T')[0] });
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null);

  // Repayment modal state
  const [repayDebt, setRepayDebt] = useState<Debt | null>(null);
  const [repayAmount, setRepayAmount] = useState<string>("");
  const [syncWithBalance, setSyncWithBalance] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("lenden-debts");
    if (saved) {
      try {
        setDebts(JSON.parse(saved));
      } catch (err) {}
    }
    setIsLoaded(true);
  }, []);

  const saveDebts = (updatedDebts: Debt[]) => {
    setDebts(updatedDebts);
    localStorage.setItem("lenden-debts", JSON.stringify(updatedDebts));
  };

  const handleSave = () => {
    if (!newDebt.person || !newDebt.amount || !newDebt.date) return;
    
    if (editingDebtId) {
      const updatedDebts = debts.map(d => {
        if (d.id === editingDebtId) {
          // Adjust remaining amount based on the new total amount 
          // (assuming no payments were made, this is simpler)
          return {
            ...d,
            person: newDebt.person!,
            amount: Number(newDebt.amount),
            remainingAmount: Number(newDebt.amount),
            date: newDebt.date!,
            description: newDebt.description || ''
          };
        }
        return d;
      });
      saveDebts(updatedDebts);
    } else {
      const debt: Debt = {
        id: crypto.randomUUID(),
        type: newDebt.type as 'borrow' | 'lend',
        person: newDebt.person,
        amount: Number(newDebt.amount),
        remainingAmount: Number(newDebt.amount),
        date: newDebt.date,
        description: newDebt.description || '',
        createdAt: Date.now()
      };
      
      saveDebts([...debts, debt]);
      
      if (syncWithBalance) {
        onAddTransaction({
          type: debt.type === 'borrow' ? 'income' : 'expense',
          amount: debt.amount,
          merchant: '',
          category: debt.type === 'borrow' ? 'ধার নেওয়া' : 'ধার দেওয়া',
          date: debt.date,
          description: `${debt.type === 'borrow' ? 'ধার নিয়েছি' : 'ধার দিয়েছি'}: ${debt.person}`
        });
      }
    }
    
    setIsAdding(false);
    setEditingDebtId(null);
    setNewDebt({ type: activeTab === 'owe' ? 'borrow' : 'lend', date: new Date().toISOString().split('T')[0] });
  };

  const handleRepay = () => {
    if (!repayDebt || !repayAmount) return;
    
    const amount = Number(repayAmount);
    if (amount <= 0 || amount > repayDebt.remainingAmount) return;
    
    const updatedDebts = debts.map(d => {
      if (d.id === repayDebt.id) {
        return { ...d, remainingAmount: d.remainingAmount - amount };
      }
      return d;
    });
    
    saveDebts(updatedDebts);
    
    if (syncWithBalance) {
      // If repaying borrowed money, it's an expense.
      // If receiving lent money, it's income.
      onAddTransaction({
        type: repayDebt.type === 'borrow' ? 'expense' : 'income',
        amount: amount,
        merchant: '',
        category: repayDebt.type === 'borrow' ? 'Repayment Made' : 'Repayment Received',
        date: new Date().toISOString().split('T')[0],
        description: `${repayDebt.type === 'borrow' ? 'Repaid to' : 'Received from'} ${repayDebt.person}`
      });
    }
    
    setRepayDebt(null);
    setRepayAmount("");
  };

  const handleDelete = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিত যে এই ঋণ ডিলিট করতে চান?")) {
      saveDebts(debts.filter(d => d.id !== id));
    }
  };

  if (!isLoaded) return null;

  const filteredDebts = debts.filter(d => d.type === (activeTab === 'owe' ? 'borrow' : 'lend'));
  
  const totalRemaining = filteredDebts.reduce((sum, d) => sum + d.remainingAmount, 0);

  return (
    <div className="space-y-3 animate-in fade-in duration-300">
      
      {/* Header / Tabs */}
      <div className="bg-white p-1.5 rounded-xl border border-slate-100 shadow-sm flex gap-1.5">
        <button 
          onClick={() => setActiveTab('owe')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'owe' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <ArrowRight className="w-3.5 h-3.5" /> আমি দিব
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('owed')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'owed' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <ArrowLeft className="w-3.5 h-3.5" /> আমি পাব
          </div>
        </button>
      </div>

      <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-500 mb-0.5 flex items-center gap-1">
             <ShieldAlert className={`w-3.5 h-3.5 ${activeTab === 'owe' ? 'text-rose-500' : 'text-emerald-500'}`} /> 
             {activeTab === 'owe' ? 'দিতে হবে (বাকি)' : 'পেতে হবে (বাকি)'}
          </div>
          <p className="text-lg font-bold text-slate-800">৳{totalRemaining.toFixed(2)}</p>
        </div>
        <button
          onClick={() => {
            setNewDebt({ type: activeTab === 'owe' ? 'borrow' : 'lend', date: new Date().toISOString().split('T')[0] });
            setIsAdding(true);
          }}
          className="w-10 h-10 bg-slate-900 text-white rounded-lg flex items-center justify-center shadow-md hover:bg-slate-800 transition-all"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-2">
        {filteredDebts.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm text-center">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <HandCoins className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm font-medium">কোনো ঋণ নেই এখানে।</p>
          </div>
        ) : (
          filteredDebts.map(debt => (
            <div key={debt.id} className="relative group bg-white p-3 sm:px-4 sm:py-3.5 rounded-xl shadow-sm flex items-center justify-between border border-slate-100 hover:border-violet-200 transition-all sm:pr-16">
              <div className="flex flex-col min-w-0 pr-2 w-full">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="font-semibold text-slate-900 truncate text-sm sm:text-base">
                    {debt.person}
                  </h4>
                  {debt.remainingAmount === 0 && (
                    <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded">
                      পরিশোধিত
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
                  <span className="shrink-0">{debt.date}</span>
                  {debt.description && (
                    <>
                      <div className="w-1 h-1 rounded-full bg-slate-300 shrink-0"></div>
                      <span className="truncate max-w-[120px] lg:max-w-[200px]">{debt.description}</span>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-end shrink-0 pl-2 pr-6 sm:pr-8">
                 <div className="font-bold text-sm sm:text-base text-slate-800">
                   ৳{debt.amount.toFixed(2)}
                 </div>
                 {debt.remainingAmount > 0 && (
                   <button 
                     onClick={() => setRepayDebt(debt)}
                     className={`mt-0.5 px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold text-white transition-colors ${debt.type === 'borrow' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                   >
                     {debt.type === 'borrow' ? `পরিশোধ ৳${debt.remainingAmount.toFixed(0)}` : `জমা নিন ৳${debt.remainingAmount.toFixed(0)}`}
                   </button>
                 )}
              </div>

              <div className="absolute right-2 sm:right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => {
                    setEditingDebtId(debt.id);
                    setNewDebt({ type: debt.type, person: debt.person, amount: debt.amount, date: debt.date, description: debt.description });
                    setIsAdding(true);
                  }}
                  className="p-1.5 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-200 shadow-sm"
                  title="এডিট"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => handleDelete(debt.id)}
                  className="p-1.5 bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-100 shadow-sm"
                  title="ডিলিট"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add New Debt Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center justify-between">
              {editingDebtId ? 'ঋণ আপডেট করুন' : (newDebt.type === 'borrow' ? 'ধার নেয়ার হিসাব' : 'ধার দেয়ার হিসাব')}
              <button 
                onClick={() => {
                  setIsAdding(false);
                  setEditingDebtId(null);
                }} 
                className="p-1.5 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">কার নাম</label>
                <input 
                  type="text" 
                  value={newDebt.person || ''}
                  onChange={e => setNewDebt({...newDebt, person: e.target.value})}
                  placeholder="যেমন: জাহিদ"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 bg-slate-50"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">কত টাকা</label>
                  <input 
                    type="number" 
                    value={newDebt.amount || ''}
                    onChange={e => setNewDebt({...newDebt, amount: Number(e.target.value)})}
                    placeholder="0.00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">কবে</label>
                  <input 
                    type="date" 
                    value={newDebt.date || ''}
                    onChange={e => setNewDebt({...newDebt, date: e.target.value})}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 bg-slate-50"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">নোট (অপশনাল)</label>
                <input 
                  type="text" 
                  value={newDebt.description || ''}
                  onChange={e => setNewDebt({...newDebt, description: e.target.value})}
                  placeholder="কি প্রয়োজনে?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 bg-slate-50 text-sm"
                />
              </div>
              
              {!editingDebtId && (
                <div className="flex items-center gap-2 pt-2">
                  <input 
                    type="checkbox" 
                    id="syncBalance" 
                    checked={syncWithBalance}
                    onChange={e => setSyncWithBalance(e.target.checked)}
                    className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500 disabled:opacity-50"
                  />
                  <label htmlFor="syncBalance" className="text-sm font-medium text-slate-700 select-none">
                    মেইন ব্যালেন্স আপডেট করুন (Creates {newDebt.type === 'borrow' ? 'Income' : 'Expense'})
                  </label>
                </div>
              )}
              
              <button
                onClick={handleSave}
                disabled={!newDebt.person || !newDebt.amount || !newDebt.date}
                className="w-full bg-slate-900 text-white rounded-xl py-3.5 font-semibold mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingDebtId ? "আপডেট করুন" : "সেভ করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Repay Modal */}
      {repayDebt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
            <h3 className="text-lg font-bold text-slate-800 mb-1 flex items-center justify-between">
              {repayDebt.type === 'borrow' ? 'পরিশোধ করুন' : 'পেমেন্ট রিসিভ'}
              <button onClick={() => setRepayDebt(null)} className="p-1.5 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </h3>
            <p className="text-sm text-slate-500 mb-4">
               বাকি আছে: ৳{repayDebt.remainingAmount.toFixed(2)}
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">কত টাকা</label>
                <input 
                  type="number" 
                  value={repayAmount}
                  onChange={e => setRepayAmount(e.target.value)}
                  placeholder="0.00"
                  max={repayDebt.remainingAmount}
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 bg-slate-50 text-lg font-bold"
                />
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="syncBalanceRepay" 
                  checked={syncWithBalance}
                  onChange={e => setSyncWithBalance(e.target.checked)}
                  className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500"
                />
                <label htmlFor="syncBalanceRepay" className="text-sm font-medium text-slate-700 select-none">
                  মেইন ব্যালেন্স আপডেট করুন (Creates {repayDebt.type === 'borrow' ? 'Expense' : 'Income'} transaction)
                </label>
              </div>
              
              <button
                onClick={handleRepay}
                disabled={!repayAmount || Number(repayAmount) <= 0 || Number(repayAmount) > repayDebt.remainingAmount}
                className="w-full bg-slate-900 text-white rounded-xl py-3.5 font-semibold mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
