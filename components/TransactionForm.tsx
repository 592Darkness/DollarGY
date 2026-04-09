"use client";

import { useState, useEffect } from "react";
import { X, Calendar, RefreshCw } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export default function TransactionForm({ 
  isOpen, 
  onClose,
  editTarget 
}: { 
  isOpen: boolean, 
  onClose: () => void,
  editTarget?: any
}) {
  const { userId } = useAuth();
  
  const categories = useQuery(api.categories.getCategories, userId ? {} : "skip");
  const seedCategories = useMutation(api.categories.seedDefaultCategories);
  const addTransaction = useMutation(api.transactions.addTransaction);
  const updateTransaction = useMutation(api.transactions.updateTransaction);

  const [type, setType] = useState<"income" | "expense">("expense");
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [recurrenceInterval, setRecurrenceInterval] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  
  const [amount, setAmount] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState<string>("");

  useEffect(() => {
    // Populate form if editing
    if (editTarget && isOpen) {
      setType(editTarget.type);
      setAmount(editTarget.amount.toString());
      setCategoryId(editTarget.categoryId);
      setDate(new Date(editTarget.date).toISOString().split('T')[0]);
      setNote(editTarget.note || "");
      setIsRecurring(editTarget.isRecurring || false);
      if (editTarget.recurrenceInterval) setRecurrenceInterval(editTarget.recurrenceInterval);
    } else if (isOpen && !editTarget) {
      // Reset for new entry
      setAmount("");
      setNote("");
      setIsRecurring(false);
      setDate(new Date().toISOString().split('T')[0]);
    }
  }, [editTarget, isOpen]);

  useEffect(() => {
    if (categories !== undefined && categories.length === 0 && userId) {
      seedCategories({});
    }
  }, [categories, userId, seedCategories]);

  useEffect(() => {
    // Ensure category selection is valid for current type
    if (categories && categories.length > 0) {
       const validForType = categories.filter(c => c.type === 'both' || c.type === type);
       const isCurrentValid = validForType.some(c => c._id === categoryId);
       
       if (!isCurrentValid && validForType.length > 0) {
         setCategoryId(validForType[0]._id);
       }
    }
  }, [categories, type, categoryId]);

  if (!isOpen || !userId) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || !categoryId || !date) return;
    
    if (editTarget) {
      await updateTransaction({
        id: editTarget._id as Id<"transactions">,
        type,
        amount: Number(amount),
        categoryId: categoryId as Id<"categories">,
        date: new Date(date).getTime(),
        note: note || undefined,
        isRecurring,
        recurrenceInterval: isRecurring ? recurrenceInterval : undefined,
      });
    } else {
      await addTransaction({
        type,
        amount: Number(amount),
        categoryId: categoryId as Id<"categories">,
        date: new Date(date).getTime(),
        note: note || undefined,
        isRecurring,
        recurrenceInterval: isRecurring ? recurrenceInterval : undefined,
      });
    }
    
    onClose();
  };

  const filteredCategories = categories?.filter(c => c.type === 'both' || c.type === type) || [];

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-black dark:hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
        
        <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">{editTarget ? "Edit Entry" : "Log Entry"}</h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          
          <div>
            <div className="flex bg-[#f4f7fe] dark:bg-slate-800 p-1 rounded-2xl w-full relative">
              <div 
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white dark:bg-slate-700 rounded-xl shadow-sm transition-transform duration-300 ease-out"
                style={{ transform: type === 'income' ? 'translate(100%, 0)' : 'translate(0, 0)' }}
              ></div>
              <button 
                type="button"
                className={`flex-1 py-2.5 text-sm font-bold rounded-xl relative z-10 transition-colors ${type === 'expense' ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}
                onClick={() => setType("expense")}
              >
                Expense
              </button>
              <button 
                type="button"
                className={`flex-1 py-2.5 text-sm font-bold rounded-xl relative z-10 transition-colors ${type === 'income' ? 'text-green-500' : 'text-gray-500 dark:text-gray-400'}`}
                onClick={() => setType("income")}
              >
                Income
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 block">Frequency</label>
            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => setIsRecurring(false)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all font-semibold text-sm ${!isRecurring ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200 dark:border-slate-800 dark:bg-slate-800 dark:hover:border-slate-700'}`}
              >
                <Calendar size={16} /> One-time
              </button>
              <button 
                type="button"
                onClick={() => setIsRecurring(true)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all font-semibold text-sm ${isRecurring ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200 dark:border-slate-800 dark:bg-slate-800 dark:hover:border-slate-700'}`}
              >
                <RefreshCw size={16} /> Recurring
              </button>
            </div>
          </div>

          {isRecurring && (
            <div className="animate-in slide-in-from-top-2 duration-200">
               <label className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-2 block">Interval</label>
               <select 
                  value={recurrenceInterval}
                  onChange={(e) => setRecurrenceInterval(e.target.value as any)}
                  className="w-full bg-indigo-50/50 dark:bg-indigo-900/30 px-4 py-3 rounded-2xl font-semibold text-indigo-700 dark:text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-200 appearance-none cursor-pointer border border-indigo-100 dark:border-indigo-800"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
               </select>
            </div>
          )}

          <hr className="border-gray-50 dark:border-slate-800" />

          <div>
             <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 block">Amount</label>
             <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
                <input 
                  type="number" 
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00" 
                  className={`w-full pl-8 pr-4 py-3 rounded-2xl font-bold focus:outline-none focus:ring-2 text-lg ${type === 'income' ? 'bg-green-50/50 focus:ring-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50/50 focus:ring-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`} 
                  required 
                />
             </div>
          </div>

          <div>
             <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 block">Category</label>
             <select 
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-[#f4f7fe] dark:bg-slate-800 px-4 py-3 rounded-2xl font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-200 appearance-none cursor-pointer border border-transparent"
                required
              >
                {filteredCategories.length === 0 ? (
                  <option value="" disabled>No categories available</option>
                ) : (
                  filteredCategories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))
                )}
             </select>
          </div>

          <div className="flex gap-4">
             <div className="flex-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 block">Date</label>
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#f4f7fe] dark:bg-slate-800 px-4 py-3 rounded-2xl text-sm font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-200" 
                  required 
                />
             </div>
          </div>

          <div>
             <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 block">Note (Optional)</label>
             <textarea 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a note..." 
                rows={2} 
                className="w-full bg-[#f4f7fe] dark:bg-slate-800 px-4 py-3 rounded-2xl text-sm text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-slate-200 resize-none"
             ></textarea>
          </div>
          
          <button type="submit" className="mt-2 bg-black text-white dark:bg-white dark:text-black w-full py-4 rounded-2xl font-bold hover:bg-gray-800 dark:hover:bg-slate-200 transition-transform hover:scale-[1.01] shadow-lg flex justify-center items-center gap-2">
             {isRecurring ? <RefreshCw size={18} /> : null}
             {editTarget ? "Update Entry" : `Save ${type.charAt(0).toUpperCase() + type.slice(1)}`}
          </button>
        </form>
      </div>
    </div>
  );
}
