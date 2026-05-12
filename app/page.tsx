"use client";

import { useEffect, useState, useRef } from "react";
import { Transaction } from "@/types/transaction";
import { Dashboard } from "@/components/Dashboard";
import { UploadScanner } from "@/components/UploadScanner";
import { TransactionModal } from "@/components/TransactionModal";
import { ReportView } from "@/components/ReportView";
import { DebtView } from "@/components/DebtView";
import { Wallet, Plus, Camera, LogOut, Home as HomeIcon, LineChart, HandCoins } from "lucide-react";
import Image from "next/image";
import { auth, googleProvider, signInWithPopup, firebaseSignOut, onAuthStateChanged, User } from "@/lib/firebase";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState("");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'report' | 'debt'>('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [scannedFile, setScannedFile] = useState<File | null>(null);

  const handleGlobalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScannedFile(file);
      setIsScannerOpen(true);
    }
    e.target.value = '';
  };

  useEffect(() => {
    // Check Firebase Auth state
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setIsAuthenticated(true);
      } else {
        // Fallback or previously logged out state
        const localAuth = sessionStorage.getItem("lenden-auth");
        if (localAuth === "true") {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          setUser(null);
        }
      }
      setIsLoaded(true);
    });

    const saved = localStorage.getItem("lenden-transactions") || localStorage.getItem("snapspend-transactions");
    if (saved) {
      try {
        setTransactions(JSON.parse(saved));
      } catch (err) {}
    }

    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setLoginError("");
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      setIsAuthenticated(true);
      sessionStorage.setItem("lenden-auth", "true");
    } catch (error: any) {
      console.error("Login failed", error);
      if (error.code === 'auth/invalid-api-key') {
         setLoginError("Firebase API Key setup failed. Please add Config.");
      } else {
         setLoginError(error.message || "Failed to login with Google");
      }
    }
  };

  const handleLogout = async () => {
    try {
      await firebaseSignOut(auth);
      setIsAuthenticated(false);
      setUser(null);
      sessionStorage.removeItem("lenden-auth");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const saveToStore = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem("lenden-transactions", JSON.stringify(newTransactions));
  };

  const handleScanComplete = (data: Omit<Transaction, "id" | "createdAt"> & { id?: string }) => {
    if (data.id) {
      // Editing existing
      const updated = transactions.map(t => t.id === data.id ? { ...t, ...data } : t);
      saveToStore(updated);
    } else {
      // Adding new
      const tx: Transaction = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
      };
      saveToStore([...transactions, tx]);
    }
  };

  const handleEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিত যে ডিলিট করতে চান?")) {
      saveToStore(transactions.filter(t => t.id !== id));
    }
  };

  if (!isLoaded) return null; // Prevent hydration mismatch

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Colorful blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-violet-400/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-fuchsia-400/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[32px] shadow-2xl shadow-violet-200/50 w-full max-w-sm border border-white relative z-10">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-tr from-violet-600 to-fuchsia-500 text-white flex items-center justify-center rounded-2xl shadow-lg shadow-violet-300">
              <Wallet className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">Welcome to Lenden</h1>
          <p className="text-slate-500 text-center text-sm mb-8">Sign in to manage your finances</p>
          
          <div className="space-y-4">
            <button 
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-700 font-medium py-3 rounded-xl hover:bg-slate-50 active:scale-[0.98] transition-all shadow-sm mb-4"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Sign in with Google
            </button>
            <p className="text-xs text-center text-slate-400 mt-4 leading-relaxed">
              If Firebase keys are not configured, please add them to the settings or your code.
            </p>
            {loginError && <p className="text-rose-500 text-sm font-medium text-center bg-rose-50 p-2 rounded">{loginError}</p>}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-28 selection:bg-violet-200 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-400/10 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-400/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 translate-y-1/2"></div>

      <div className="max-w-2xl mx-auto px-4 py-6 sm:px-6 relative z-10">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <Image src={user.photoURL} alt="Profile" width={40} height={40} className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-tr from-violet-600 to-fuchsia-500 text-white flex items-center justify-center rounded-xl shadow-md shadow-violet-200">
                <Wallet className="w-5 h-5" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800 leading-tight">
                Lenden
              </h1>
              <p className="text-slate-500 text-[10px] sm:text-xs font-medium uppercase tracking-wider">
                Hi, {user?.displayName ? user.displayName.split(' ')[0] : 'User'}
              </p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-full transition-colors"
            title="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        {activeTab === 'home' && (
          <Dashboard transactions={transactions} onDelete={handleDelete} onEdit={handleEdit} />
        )}
        {activeTab === 'report' && (
          <ReportView transactions={transactions} />
        )}
        {activeTab === 'debt' && (
          <DebtView onAddTransaction={handleScanComplete} />
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe z-40">
        <div className="max-w-2xl mx-auto flex items-center justify-around py-2 px-2 sm:px-6">
          <button 
            onClick={() => setActiveTab('home')} 
            className={`flex flex-col items-center gap-1 p-2 w-16 transition-colors ${activeTab === 'home' ? 'text-violet-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <HomeIcon className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-semibold">হোম</span>
          </button>
          
          <button 
            onClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }} 
            className="flex flex-col items-center gap-1 p-2 w-16 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-semibold">যোগ</span>
          </button>

          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="flex flex-col items-center gap-1 p-2 w-16 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-semibold">স্ক্যান</span>
          </button>

          <button 
            onClick={() => setActiveTab('report')} 
            className={`flex flex-col items-center gap-1 p-2 w-16 transition-colors ${activeTab === 'report' ? 'text-violet-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <LineChart className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-semibold">রিপোর্ট</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('debt')} 
            className={`flex flex-col items-center gap-1 p-2 w-16 transition-colors ${activeTab === 'debt' ? 'text-violet-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <HandCoins className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-[10px] sm:text-xs font-semibold">ঋণ</span>
          </button>
        </div>
      </nav>

      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleGlobalFileChange} 
      />

      <UploadScanner 
        isOpen={isScannerOpen}
        initialFile={scannedFile}
        clearInitialFile={() => setScannedFile(null)}
        onClose={() => {
          setIsScannerOpen(false);
          setScannedFile(null);
        }} 
        onScanComplete={handleScanComplete} 
      />
      
      {isModalOpen && (
        <TransactionModal 
          initialData={editingTransaction}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTransaction(null);
          }} 
          onSave={handleScanComplete} 
        />
      )}
    </main>
  );
}
