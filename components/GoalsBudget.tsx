"use client";

import { DollarSign, Receipt, ShoppingBag, Smartphone } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";



function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("salary")) return <DollarSign size={16} />;
  if (n.includes("rent") || n.includes("util") || n.includes("bill")) return <Receipt size={16} />;
  if (n.includes("shop") || n.includes("grocer")) return <ShoppingBag size={16} />;
  return <Smartphone size={16} />;
}

export default function GoalsBudget() {
  const { userId } = useAuth();
  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");
  const categories = useQuery(api.categories.getCategories, userId ? {} : "skip");
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");

  const isLoading = transactions === undefined || categories === undefined;
  
  const currencyStr = preferences?.currency || "USD";
  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr, minimumFractionDigits: 0 }).format(amount);
  }

  // Build spending-per-category data from real transactions
  const categorySpending = (() => {
    if (!transactions || !categories) return [];

    const expenseCategories = categories.filter(c => c.type === "expense" || c.type === "both");
    const spendMap = new Map<string, number>();

    transactions.filter(t => t.type === "expense").forEach(t => {
      spendMap.set(t.categoryId, (spendMap.get(t.categoryId) || 0) + t.amount);
    });

    return expenseCategories.map(cat => {
      const spent = spendMap.get(cat._id) || 0;
      return { name: cat.name, spent };
    }).filter(c => c.spent > 0);
  })();

  // Total expense for percentage calculations
  const totalExpense = categorySpending.reduce((acc, c) => acc + c.spent, 0);

  // Build daily activity bars from real transactions (last 15 data points)
  const activityBars = (() => {
    if (!transactions) return [];

    const dayMap = new Map<string, number>();
    transactions.filter(t => t.type === 'expense').forEach(t => {
      const key = new Date(t.date).toISOString().split("T")[0];
      dayMap.set(key, (dayMap.get(key) || 0) + t.amount);
    });

    const sorted = Array.from(dayMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    return sorted.slice(-15).map(([, amount]) => amount);
  })();

  const maxBar = Math.max(...activityBars, 1);
  const totalActivity = activityBars.reduce((a, b) => a + b, 0);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm flex-1 flex flex-col pt-7 border border-transparent dark:border-slate-800">
      <h3 className="font-semibold text-lg mb-6 text-slate-800 dark:text-white">Spending by Category</h3>
      <div className="flex flex-col gap-5 flex-1 justify-around">
        {isLoading ? (
          <div className="text-center py-8 text-gray-400 text-sm">Loading...</div>
        ) : categorySpending.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">No expenses yet. Add a transaction to see category spending.</div>
        ) : (
          categorySpending.slice(0, 5).map((cat, i) => {
            const pct = totalExpense > 0 ? Math.round((cat.spent / totalExpense) * 100) : 0;
            return (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#f4f7fe] dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-gray-400 shrink-0 shadow-sm border border-gray-50 dark:border-slate-700">
                  {getCategoryIcon(cat.name)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">{cat.name}</span>
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{formatCurrency(cat.spent)} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-[#f4f7fe] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-800 dark:bg-slate-400 rounded-full transition-all duration-1000 ease-out" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-7 pt-5 border-t border-gray-100 dark:border-slate-800">
        <div className="flex justify-between items-end mb-4">
          <h3 className="font-semibold text-sm text-slate-800 dark:text-white">Activity Graph</h3>
          <span className="font-bold text-lg text-slate-800 dark:text-white">
            {isLoading ? "---" : formatCurrency(totalActivity)}
          </span>
        </div>
        <div className="flex items-end h-[50px] gap-1.5 px-0.5 mt-2">
          {isLoading || activityBars.length === 0 ? (
            <div className="text-xs text-gray-400 w-full text-center py-3">No activity data yet</div>
          ) : (
            activityBars.map((amount, i) => (
              <div
                key={i}
                className="flex-1 bg-slate-800 dark:bg-slate-600 rounded-sm hover:bg-slate-600 dark:hover:bg-slate-500 transition-colors cursor-pointer"
                style={{ height: `${Math.max((amount / maxBar) * 100, 5)}%` }}
                title={formatCurrency(amount)}
              ></div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
