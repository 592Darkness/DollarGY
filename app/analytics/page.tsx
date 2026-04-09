"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, YAxis, CartesianGrid } from 'recharts';
import { useAuth } from "@clerk/nextjs";
import { Wallet, TrendingUp, TrendingDown, Clock } from "lucide-react";

export default function AnalyticsPage() {
  const { isSignedIn } = useAuth();
  const transactions = useQuery(api.transactions.getTransactions, isSignedIn ? {} : "skip");
  const categories = useQuery(api.categories.getCategories, isSignedIn ? {} : "skip");

  const isLoading = transactions === undefined || categories === undefined;

  // Process data
  const totalIncome = transactions?.filter(t => t.type === "income").reduce((acc, curr) => acc + curr.amount, 0) || 0;
  const totalExpense = transactions?.filter(t => t.type === "expense").reduce((acc, curr) => acc + curr.amount, 0) || 0;
  const balance = totalIncome - totalExpense;

  // Process timeline data (last 7 days simply)
  const getTimelineData = () => {
    if (!transactions) return [];
    
    // Group by date (MM/DD)
    const map = new Map();
    const sorted = [...transactions].sort((a, b) => a.date - b.date);
    
    sorted.forEach(t => {
      const date = new Date(t.date);
      const key = `${date.getMonth() + 1}/${date.getDate()}`;
      if (!map.has(key)) map.set(key, { name: key, income: 0, expense: 0 });
      
      const entry = map.get(key);
      if (t.type === 'income') entry.income += t.amount;
      else entry.expense += t.amount;
    });
    
    return Array.from(map.values()).slice(-7); // Last 7 active days
  };

  // Process Category Data
  const getCategoryData = () => {
    if (!transactions || !categories) return [];
    
    const expenses = transactions.filter(t => t.type === 'expense');
    const map = new Map();
    
    expenses.forEach(t => {
      const cat = categories.find(c => c._id === t.categoryId);
      const name = cat?.name || "Other";
      map.set(name, (map.get(name) || 0) + t.amount);
    });
    
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  const timelineData = getTimelineData();
  const categoryData = getCategoryData();
  const COLORS = ['#111827', '#4b5563', '#9ca3af', '#d1d5db', '#f3f4f6'];

  const preferences = useQuery(api.users.getPreferences, isSignedIn ? {} : "skip");
  const currencyStr = preferences?.currency || "USD";

  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr, minimumFractionDigits: 0 }).format(amount);
  }

  return (
    <div className="p-8 flex flex-col gap-8 h-full max-w-6xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Analytics Review</h1>
        <select className="bg-white dark:bg-slate-900 border text-sm border-gray-100 dark:border-slate-800 text-slate-800 dark:text-white rounded-full px-4 py-2 font-semibold outline-none cursor-pointer shadow-sm focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent">
           <option>Last 30 Days</option>
           <option>This Year</option>
           <option>All Time</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
           <div className="w-10 h-10 rounded-full bg-[#f4f7fe] dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-gray-400 mb-4">
             <Wallet size={20} />
           </div>
           <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Net Balance</p>
           <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{isLoading ? "---" : formatCurrency(balance)}</h2>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
           <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 mb-4">
             <TrendingUp size={20} />
           </div>
           <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Income</p>
           <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{isLoading ? "---" : formatCurrency(totalIncome)}</h2>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
           <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
             <TrendingDown size={20} />
           </div>
           <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Expenses</p>
           <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{isLoading ? "---" : formatCurrency(totalExpense)}</h2>
        </div>
        <div className="bg-gradient-to-br from-slate-800 to-black p-6 rounded-3xl shadow-sm flex flex-col justify-between text-white relative overflow-hidden group border border-transparent dark:border-slate-800">
           <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Clock size={100} />
           </div>
           <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white mb-4 backdrop-blur-sm shadow-inner">
             <Clock size={20} />
           </div>
           <p className="text-gray-300 text-sm font-medium mb-1 relative z-10">Avg. Daily Spend</p>
           <h2 className="text-2xl font-bold text-white relative z-10">
             {isLoading ? "---" : formatCurrency(timelineData.length ? totalExpense / timelineData.length : 0)}
           </h2>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-[400px]">
        {/* Timeline Chart */}
        <div className="flex-[2] bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-6">Income vs Expenses</h3>
          <div className="flex-1 min-h-0">
            {timelineData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" strokeOpacity={0.2} />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} dy={10} />
                   <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} tickFormatter={(val) => formatCurrency(val)} />
                   <Tooltip 
                     cursor={{fill: 'transparent'}}
                     contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', fontWeight: 'bold', backgroundColor: 'var(--color-background)', color: 'var(--color-foreground)' }}
                   />
                   <Bar dataKey="income" fill="#111827" radius={[4, 4, 0, 0]} maxBarSize={40} />
                   <Bar dataKey="expense" fill="#d1d5db" radius={[4, 4, 0, 0]} maxBarSize={40} />
                 </BarChart>
               </ResponsiveContainer>
            ) : (
               <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <p>Not enough data to display.</p>
               </div>
            )}
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="flex-1 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-4">Expenses by Category</h3>
          <div className="flex-1 min-h-0 relative">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    innerRadius="65%"
                    outerRadius="90%"
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', fontWeight: 'bold', backgroundColor: 'var(--color-background)', color: 'var(--color-foreground)' }}
                    formatter={(val) => formatCurrency(Number(val))}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                 <p>No expenses yet.</p>
              </div>
            )}
            
            {/* Custom Legend inside Doughnut */}
            {categoryData.length > 0 && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center flex-col">
                 <span className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Top Spend</span>
                 <span className="text-lg font-bold text-slate-800 dark:text-white truncate px-4 max-w-[150px]">{categoryData[0].name}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
