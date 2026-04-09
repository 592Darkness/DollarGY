"use client";

import { ArrowLeftRight, Download, Receipt, DollarSign, Smartphone, Plus, ShoppingBag, Edit, Trash2, MoreVertical } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import TransactionForm from "./TransactionForm";
import { useAuth } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("salary")) return <DollarSign size={18} />;
  if (n.includes("rent") || n.includes("util")) return <Receipt size={18} />;
  if (n.includes("shop") || n.includes("grocer")) return <ShoppingBag size={18} />;
  if (n.includes("transfer")) return <ArrowLeftRight size={18} />;
  return <Smartphone size={18} />;
}

export default function RecentTransactions() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const { userId } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);

  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");
  const categories = useQuery(api.categories.getCategories, userId ? {} : "skip");
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");
  
  const deleteTransaction = useMutation(api.transactions.deleteTransaction);

  const isLoading = transactions === undefined || categories === undefined;
  const currencyStr = preferences?.currency || "USD";

  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr }).format(amount);
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEdit = (tx: any) => {
    setEditTarget(tx);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleDelete = async (id: string) => {
    await deleteTransaction({ id: id as Id<"transactions"> });
    setOpenMenuId(null);
  };

  return (
    <>
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm flex-1">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white">Recent Transactions</h3>
          <div className="flex gap-4">
            <button 
              onClick={() => { setEditTarget(null); setIsModalOpen(true); }}
              className="flex items-center gap-2 bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded-full text-xs font-semibold shadow-sm hover:scale-[1.02] transition-transform"
            >
              <Plus size={14} /> Add Transaction
            </button>
            <button className="text-gray-400 hover:text-black dark:text-gray-500 dark:hover:text-white w-8 h-8 flex items-center justify-center bg-gray-50 dark:bg-slate-800 rounded-full transition-colors">
              <Download size={16} />
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {isLoading ? (
            <div className="text-center py-8 text-gray-400 text-sm">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">No recent transactions. Add one to see it here!</div>
          ) : (
            transactions.map(tx => {
              const category = categories.find(c => c._id === tx.categoryId);
              const isIncome = tx.type === "income";
              const isMenuOpen = openMenuId === tx._id;
              
              return (
                <div key={tx._id} className={`group flex items-center justify-between p-3.5 rounded-2xl ${isIncome ? 'bg-[#f8f9fd] dark:bg-slate-800/50 border border-[#f4f7fe] dark:border-slate-800' : 'hover:bg-gray-50 dark:hover:bg-slate-800/80 border border-transparent transition-all'}`}>
                  <div className="flex items-center gap-4 w-5/12">
                    <div className="w-10 h-10 bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700 rounded-xl flex items-center justify-center text-slate-600 dark:text-gray-400 shrink-0">
                      {getCategoryIcon(category?.name || "Unknown")}
                    </div>
                    <div className="truncate pr-2">
                      <div className="font-semibold text-sm text-slate-800 dark:text-white truncate">{category?.name || "Unknown"}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{tx.note || "No note"}</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 w-2/12 hidden md:block">{new Date(tx.date).toLocaleDateString("en-GB")}</div>
                  <div className="flex items-center justify-end gap-3 w-4/12 md:w-3/12 relative">
                    <div className={`text-sm font-bold text-right ${isIncome ? 'text-green-600 dark:text-green-400' : 'text-slate-800 dark:text-white'}`}>
                      {isIncome ? "+" : "-"}{formatCurrency(tx.amount)}
                    </div>
                    
                    {/* Action Menu */}
                    <div className="relative" ref={isMenuOpen ? menuRef : null}>
                      <button 
                        onClick={() => setOpenMenuId(isMenuOpen ? null : tx._id)}
                        className={`p-1.5 rounded-full transition-colors ${isMenuOpen ? 'bg-gray-200 dark:bg-slate-700 text-black dark:text-white' : 'text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 opacity-0 group-hover:opacity-100'}`}
                      >
                        <MoreVertical size={16} />
                      </button>
                      
                      {isMenuOpen && (
                        <div className="absolute right-0 top-8 w-32 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                           <button 
                             onClick={() => handleEdit(tx)}
                             className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/50"
                           >
                              <Edit size={14} /> Edit
                           </button>
                           <button 
                             onClick={() => handleDelete(tx._id)}
                             className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                           >
                              <Trash2 size={14} /> Delete
                           </button>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      
      <TransactionForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} editTarget={editTarget} />
    </>
  );
}
