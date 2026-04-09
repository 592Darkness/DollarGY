"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/nextjs";
import { Id } from "@/convex/_generated/dataModel";
import { Plus, Trash2, Edit3, Tags, DollarSign, ExternalLink, X, AlertTriangle } from "lucide-react";


function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function CategoriesPage() {
  const { userId } = useAuth();
  
  const categories = useQuery(api.categories.getCategories, userId ? {} : "skip");
  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");
  
  const currencyStr = preferences?.currency || "USD";
  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr }).format(amount);
  }
  
  const addCategory = useMutation(api.categories.addCategory);
  const deleteCategory = useMutation(api.categories.deleteCategory);
  const deleteTransaction = useMutation(api.transactions.deleteTransaction);

  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState<"income" | "expense" | "both">("expense");

  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const isLoading = categories === undefined || transactions === undefined;

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    
    await addCategory({
      name: newCatName,
      type: newCatType,
    });
    setNewCatName("");
    setShowAddForm(false);
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCategory({ id: id as Id<"categories"> });
    if (activeCategoryId === id) setActiveCategoryId(null);
  };

  const handleDeleteTx = async (id: string) => {
    await deleteTransaction({ id: id as Id<"transactions"> });
  };

  if (isLoading) {
    return <div className="p-8 h-full flex justify-center items-center text-gray-400">Loading Configuration...</div>;
  }

  const activeCategory = categories?.find(c => c._id === activeCategoryId);
  const activeTransactions = transactions?.filter(t => t.categoryId === activeCategoryId) || [];

  const totalSpentInActive = activeTransactions.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const totalIncomeInActive = activeTransactions.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="p-8 max-w-6xl mx-auto w-full h-full flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Categories & Rules</h1>
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-black text-white dark:bg-white dark:text-black px-5 py-2.5 rounded-full font-bold text-sm hover:bg-gray-800 dark:hover:bg-gray-200 transition-transform hover:scale-105 shadow-md flex items-center gap-2"
        >
          <Plus size={16} /> New Category
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 flex gap-4 items-center animate-in fade-in slide-in-from-top-2">
           <input 
             type="text" 
             placeholder="Category Name (e.g. Subscriptions)" 
             value={newCatName}
             onChange={(e) => setNewCatName(e.target.value)}
             className="bg-[#f4f7fe] dark:bg-slate-800 px-4 py-3 rounded-xl font-bold text-slate-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 flex-1"
             autoFocus
           />
           <select 
             value={newCatType}
             onChange={(e) => setNewCatType(e.target.value as any)}
             className="bg-[#f4f7fe] dark:bg-slate-800 px-4 py-3 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48"
           >
             <option value="expense">Expense Only</option>
             <option value="income">Income Only</option>
             <option value="both">Both</option>
           </select>
           <button onClick={handleAddCategory} className="bg-black text-white dark:bg-white dark:text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-gray-200">Save</button>
           <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-2"><X size={20}/></button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 flex-1 min-h-0">
        
        {/* Left Column: List of Categories */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm flex flex-col overflow-hidden border border-gray-50 dark:border-slate-800 max-w-md">
           <div className="p-6 border-b border-gray-50 dark:border-slate-800 flex items-center gap-3 bg-[#fcfdfe] dark:bg-slate-800/50">
              <div className="w-10 h-10 bg-[#f4f7fe] dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-700 dark:text-gray-300">
                <Tags size={18} />
              </div>
              <h2 className="font-bold text-lg text-slate-800 dark:text-white">Your Categories</h2>
           </div>
           <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {categories?.map((cat) => {
                 const txCount = transactions?.filter(t => t.categoryId === cat._id).length || 0;
                 return (
                   <div 
                     key={cat._id} 
                     onClick={() => setActiveCategoryId(cat._id)}
                     className={`p-4 rounded-2xl cursor-pointer border-2 transition-all flex justify-between items-center group ${activeCategoryId === cat._id ? 'border-black dark:border-white shadow-md relative' : 'border-transparent hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}
                   >
                     <div>
                       <h3 className={`font-bold ${activeCategoryId === cat._id ? 'text-black dark:text-white' : 'text-slate-800 dark:text-gray-300'}`}>{cat.name}</h3>
                       <div className="flex gap-2 mt-1 -ml-1">
                         <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${cat.type === 'income' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : cat.type === 'expense' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                           {cat.type}
                         </span>
                         <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#f4f7fe] dark:bg-slate-800 text-blue-700 dark:text-blue-400">
                           {txCount} Logs
                         </span>
                       </div>
                     </div>
                     <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!cat.isDefault && (
                          <button 
                            title="Delete custom category"
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(cat._id); }}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                     </div>
                   </div>
                 );
              })}
              
              {/* Delete Confirmation Modal Overlay */}
              {deleteConfirm && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                   <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-8 rounded-3xl max-w-sm w-full shadow-2xl relative animate-in zoom-in-95">
                      <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex justify-center items-center mx-auto mb-4">
                        <AlertTriangle size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-center text-slate-800 dark:text-white mb-2">Delete Category?</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6 font-medium">This will remove the category completely. Transactions under this category will need to be re-categorized.</p>
                      <div className="flex gap-3">
                         <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                         <button onClick={() => { handleDeleteCategory(deleteConfirm); setDeleteConfirm(null); }} className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors">Confirm Delete</button>
                      </div>
                   </div>
                </div>
              )}
           </div>
        </div>

        {/* Right Column: Active Category Details & Transactions */}
        <div className="flex-[2] bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm flex flex-col overflow-hidden border border-gray-50 dark:border-slate-800">
           {activeCategory ? (
             <>
               <div className="p-8 border-b border-gray-50 dark:border-slate-800 bg-gradient-to-br from-slate-800 to-black text-white relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
                  <h2 className="text-3xl font-bold mb-2 relative z-10">{activeCategory.name}</h2>
                  <p className="text-gray-300 text-sm font-medium relative z-10 uppercase tracking-widest flex items-center gap-2">
                     <span className={`w-2 h-2 rounded-full ${activeCategory.type === 'income' ? 'bg-green-400' : activeCategory.type === 'expense' ? 'bg-red-400' : 'bg-blue-400'}`}></span>
                     {activeCategory.type} TYPE
                  </p>
                  
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 mt-6 grid grid-cols-2 gap-4 relative z-10 border border-white/20">
                     <div>
                       <span className="text-gray-400 text-xs font-bold uppercase tracking-widest block mb-1">Total Expenses</span>
                       <span className="text-xl font-bold text-white">{formatCurrency(totalSpentInActive)}</span>
                     </div>
                     <div>
                       <span className="text-gray-400 text-xs font-bold uppercase tracking-widest block mb-1">Total Income</span>
                       <span className="text-xl font-bold text-white">{formatCurrency(totalIncomeInActive)}</span>
                     </div>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto p-4 bg-[#fcfdfe] dark:bg-slate-900">
                  <h3 className="font-bold text-sm text-gray-400 dark:text-gray-500 uppercase tracking-widest px-4 mb-4 mt-2">Ledger Details</h3>
                  
                  {activeTransactions.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 dark:text-gray-500 font-medium text-sm">
                      No transactions found for {activeCategory.name}.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {activeTransactions.sort((a,b) => b.date - a.date).map(tx => (
                        <div key={tx._id} className="flex justify-between items-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 hover:shadow-sm transition-shadow group">
                           <div className="flex items-center gap-4">
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${tx.type === 'income' ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
                               <DollarSign size={16} />
                             </div>
                             <div>
                               <p className="font-bold text-sm text-slate-800 dark:text-white">{tx.note || "No specific note"}</p>
                               <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 mt-0.5">
                                 <span>{formatDate(tx.date)}</span>
                                 {tx.isRecurring && (
                                   <>
                                     <span className="w-1 h-1 bg-gray-300 dark:bg-slate-600 rounded-full"></span>
                                     <span className="text-indigo-500 bg-indigo-50 dark:bg-slate-800 dark:text-indigo-400 px-1.5 py-0.5 rounded uppercase tracking-wider text-[9px]">{tx.recurrenceInterval} recurring</span>
                                   </>
                                 )}
                               </div>
                             </div>
                           </div>
                           <div className="flex items-center gap-4">
                             <span className={`font-bold ${tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-slate-800 dark:text-white'}`}>
                               {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                             </span>
                             <button
                               onClick={() => handleDeleteTx(tx._id)}
                               className="text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity bg-red-50 dark:bg-red-900/30 p-2 rounded-lg"
                               title="Delete transaction"
                             >
                                <Trash2 size={16} />
                             </button>
                           </div>
                        </div>
                      ))}
                    </div>
                  )}
               </div>
             </>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#fcfdfe] dark:bg-slate-900">
               <div className="w-20 h-20 bg-[#f4f7fe] dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6">
                 <ExternalLink size={32} />
               </div>
               <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Select a Category</h3>
               <p className="text-gray-500 dark:text-gray-400 text-sm max-w-[250px] font-medium leading-relaxed">Choose a category on the left to see its active ledger and financial summary.</p>
             </div>
           )}
        </div>

      </div>
    </div>
  );
}
