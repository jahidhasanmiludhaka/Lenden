"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Camera, Image as ImageIcon, Loader2, UploadCloud, X, Check } from "lucide-react";
import { analyzeReceipt } from "@/lib/gemini";
import { Transaction } from "@/types/transaction";

export function UploadScanner({ 
  isOpen, 
  onClose, 
  onScanComplete,
  initialFile,
  clearInitialFile
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onScanComplete: (tx: Omit<Transaction, "id" | "createdAt">) => void;
  initialFile?: File | null;
  clearInitialFile?: () => void;
}) {
  const [isScanning, setIsScanning] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Food & Dining");
  const [description, setDescription] = useState<string>("");
  const [txData, setTxData] = useState<any>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [customCategories, setCustomCategories] = useState<{income: string[], expense: string[]}>({
    income: ["Job Salary", "Business Profit", "Investment Return", "Salary", "Business", "Gift", "Cash In", "Other Income"],
    expense: ["Personal Expense", "Family Expense", "Business Expense", "Food & Dining", "Transport", "Shopping", "Utility", "Send Money", "Entertainment", "Health", "Other Expense"]
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const performScan = useCallback(async (base64Str: string, mime: string) => {
    setIsScanning(true);
    setTxData(null);
    try {
      const data = await analyzeReceipt(base64Str, mime);
      setTxData(data);
      setDescription(data.description || "");
      if (data.type === 'income') setSelectedCategory("Cash In");
      else setSelectedCategory("Send Money"); // sensible defaults
    } catch (err: any) {
      alert(err.message || "Failed to scan image.");
      setSelectedImage(null);
    } finally {
      setIsScanning(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("lenden-categories");
    if (saved) {
      try {
        setCustomCategories(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse categories");
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialFile) {
      const mime = initialFile.type;
      setMimeType(mime);
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setSelectedImage(base64);
        performScan(base64, mime);
        if (clearInitialFile) clearInitialFile();
      };
      reader.readAsDataURL(initialFile);
    }
  }, [isOpen, initialFile, clearInitialFile, performScan]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const mime = file.type;
    setMimeType(mime);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setSelectedImage(base64);
      performScan(base64, mime);
    };
    reader.readAsDataURL(file);
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    const type = txData?.type || 'expense';
    const updated = {
      ...customCategories,
      [type]: [newCategoryName.trim(), ...customCategories[type as 'income'|'expense']]
    };
    setCustomCategories(updated);
    localStorage.setItem("lenden-categories", JSON.stringify(updated));
    setSelectedCategory(newCategoryName.trim());
    setNewCategoryName("");
    setShowAddCategory(false);
  };

  const handleSave = () => {
    if (!txData) return;
    const newTx: Omit<Transaction, "id" | "createdAt"> = {
      type: txData.type as 'income' | 'expense',
      amount: txData.amount,
      merchant: txData.merchant || "Unknown",
      category: selectedCategory,
      date: txData.date,
      description: description,
      currency: "BDT",
      imageUrl: selectedImage as string,
    };
    onScanComplete(newTx);
    closeModal();
  };

  const closeModal = () => {
    onClose();
    setTimeout(() => {
      setSelectedImage(null);
      setIsScanning(false);
      setTxData(null);
      setDescription("");
      setSelectedCategory("Food & Dining");
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-t-[24px] sm:rounded-[24px] w-full max-w-lg overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-violet-500" />
            রিসিপ্ট স্ক্যান
          </h2>
          <button onClick={closeModal} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 transition-colors disabled:opacity-50" disabled={isScanning}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto">
          {!selectedImage ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer hover:bg-violet-50 hover:border-violet-300 transition-all group"
            >
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-6 h-6 text-slate-500 group-hover:text-violet-500 transition-colors" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1 text-sm">ছবি আপলোড করুন</h3>
              <p className="text-xs text-slate-500">রিসিপ্ট বা পেমেন্ট স্ক্রিনশটের ছবি দিন</p>
            </div>
          ) : (
            <>
              <div className="relative rounded-xl overflow-hidden bg-slate-50 border border-slate-200 h-28 flex items-center justify-center group shadow-inner">
                <img src={selectedImage} alt="Receipt preview" className="max-h-full max-w-full object-contain" />
                <button 
                  onClick={() => {
                     setSelectedImage(null);
                     setTxData(null);
                  }}
                  disabled={isScanning}
                  className="absolute top-2 right-2 bg-white/90 backdrop-blur text-slate-700 p-1.5 rounded-full shadow-sm hover:bg-white transition-colors disabled:opacity-50 disabled:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isScanning ? (
                <div className="flex flex-col items-center justify-center py-6 space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
                    <p className="text-sm font-medium text-slate-600">বিস্তারিত চেক করা হচ্ছে...</p>
                </div>
              ) : txData ? (
                <div className="space-y-4 animate-in fade-in duration-300">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-3">
                           <div>
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">কত টাকা</p>
                               <p className="text-2xl font-bold text-slate-800">৳{txData.amount}</p>
                           </div>
                           <div className="text-right">
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">ধরন</p>
                               <p className={`text-sm font-bold capitalize ${txData.type === 'income' ? 'text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100' : 'text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100'}`}>
                                 {txData.type === 'income' ? 'আয়' : 'খরচ'}
                               </p>
                           </div>
                        </div>
                        <div className="flex items-center justify-between">
                           <div>
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">কবে</p>
                               <p className="text-sm font-semibold text-slate-700">{txData.date}</p>
                           </div>
                           {txData.merchant && txData.merchant.toLowerCase() !== "unknown" && (
                             <div className="text-right max-w-[50%]">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">যেখানে</p>
                                 <p className="text-sm font-semibold text-slate-700 truncate">{txData.merchant}</p>
                             </div>
                           )}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">খাত</label>
                          {!showAddCategory ? (
                            <div className="relative">
                              <select 
                                value={selectedCategory}
                                onChange={e => {
                                  if (e.target.value === "ADD_NEW") setShowAddCategory(true);
                                  else setSelectedCategory(e.target.value);
                                }}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow bg-slate-50 focus:bg-white text-sm font-medium appearance-none"
                              >
                                {customCategories[txData.type as 'income' | 'expense'].map(c => (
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
                          <label className="text-xs font-semibold text-slate-700 block mb-1">বিবরণ</label>
                          <input 
                            type="text" 
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="যেমন: দুপুরের খাবার"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow bg-slate-50 focus:bg-white text-sm font-medium"
                          />
                        </div>
                    </div>
                </div>
              ) : null}
            </>
          )}

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
        
        <div className="p-4 border-t border-slate-50 shrink-0">
          <button 
            onClick={!selectedImage ? () => fileInputRef.current?.click() : handleSave}
            disabled={(!txData && !!selectedImage) || isScanning}
            className="w-full bg-violet-600 text-white rounded-xl py-3.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:bg-violet-700 transition-colors shadow-md shadow-violet-200 h-12"
          >
             {isScanning ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>চেক করা হচ্ছে...</span>
                </>
             ) : selectedImage && txData ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>যোগ করুন</span>
                </>
             ) : (
                <>
                  <Camera className="w-5 h-5" />
                  <span>ছবি দিন</span>
                </>
             )}
          </button>
        </div>
      </div>
    </div>
  );
}
