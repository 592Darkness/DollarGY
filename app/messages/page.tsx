"use client";

import { DollarSign, TrendingDown, TrendingUp, ArrowLeftRight, Receipt, Search } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";



function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function MessagesPage() {
  const { userId } = useAuth();
  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");
  const categories = useQuery(api.categories.getCategories, userId ? {} : "skip");
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");
  
  const currencyStr = preferences?.currency || "USD";
  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr }).format(amount);
  }

  const [activeIndex, setActiveIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const isLoading = transactions === undefined || categories === undefined;

  // Build "insight threads" from real transaction data
  const threads = (() => {
    if (!transactions || !categories || transactions.length === 0) return [];

    const totalIncome = transactions.filter(t => t.type === "income").reduce((a, c) => a + c.amount, 0);
    const totalExpense = transactions.filter(t => t.type === "expense").reduce((a, c) => a + c.amount, 0);
    const balance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0;

    // Thread 1: Financial Summary
    const summaryThread = {
      id: "summary",
      title: "Financial Summary",
      preview: `Balance: ${formatCurrency(balance)}`,
      time: "Live",
      icon: <TrendingUp size={18} className="text-emerald-600" />,
      bg: "bg-emerald-50 dark:bg-emerald-900/30",
      messages: [
        { type: "received" as const, text: `📊 Here's your current financial snapshot:` },
        { type: "received" as const, text: `Total Income: ${formatCurrency(totalIncome)}\nTotal Expenses: ${formatCurrency(totalExpense)}\nNet Balance: ${formatCurrency(balance)}\nSavings Rate: ${savingsRate}%` },
        ...(savingsRate > 20
          ? [{ type: "received" as const, text: `Great job! Your savings rate of ${savingsRate}% is above the recommended 20%. Keep it up! 🎉` }]
          : savingsRate > 0
            ? [{ type: "received" as const, text: `Your savings rate is ${savingsRate}%. The recommended target is 20%. Consider reducing discretionary spending.` }]
            : [{ type: "received" as const, text: `⚠️ You're spending more than you earn. Review your expenses to find areas to cut back.` }]),
      ],
    };

    // Thread 2: Top Spending Categories
    const expenseByCategory = new Map<string, number>();
    transactions.filter(t => t.type === "expense").forEach(t => {
      const cat = categories.find(c => c._id === t.categoryId);
      const name = cat?.name || "Other";
      expenseByCategory.set(name, (expenseByCategory.get(name) || 0) + t.amount);
    });
    const sortedCategories = Array.from(expenseByCategory.entries()).sort((a, b) => b[1] - a[1]);

    const spendingThread = {
      id: "spending",
      title: "Spending Breakdown",
      preview: sortedCategories.length > 0 ? `Top: ${sortedCategories[0][0]}` : "No expenses",
      time: "Live",
      icon: <Receipt size={18} className="text-amber-600" />,
      bg: "bg-amber-50 dark:bg-amber-900/30",
      messages: [
        { type: "received" as const, text: `💰 Here's where your money is going:` },
        ...sortedCategories.map(([name, amount]) => ({
          type: "received" as const,
          text: `${name}: ${formatCurrency(amount)} (${totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0}% of spending)`,
        })),
        ...(sortedCategories.length === 0
          ? [{ type: "received" as const, text: "No expenses recorded yet. Add some transactions to see your breakdown." }]
          : []),
      ],
    };

    // Thread 3: Recent Activity Feed
    const recentThread = {
      id: "recent",
      title: "Recent Activity",
      preview: `${transactions.length} transaction${transactions.length !== 1 ? "s" : ""} recorded`,
      time: "Live",
      icon: <ArrowLeftRight size={18} className="text-blue-600" />,
      bg: "bg-blue-50 dark:bg-blue-900/30",
      messages: transactions.slice(0, 10).map(tx => {
        const cat = categories.find(c => c._id === tx.categoryId);
        const isIncome = tx.type === "income";
        return {
          type: "received" as const,
          text: `${isIncome ? "➕" : "➖"} ${formatCurrency(tx.amount)} — ${cat?.name || "Unknown"} on ${formatDate(tx.date)}${tx.note ? ` (${tx.note})` : ""}`,
        };
      }),
    };

    return [summaryThread, spendingThread, recentThread];
  })();

  const filteredThreads = threads.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeThread = filteredThreads[activeIndex] || filteredThreads[0];

  return (
    <div className="p-8 max-w-6xl mx-auto w-full h-[calc(100vh-100px)] flex gap-8">
      
      {/* Sidebar */}
      <div className="w-full md:w-80 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-[2rem] shadow-sm flex flex-col shrink-0 overflow-hidden">
        <div className="p-6 pb-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Insights</h2>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setActiveIndex(0); }}
              className="w-full bg-[#f4f7fe] dark:bg-slate-800 pl-10 pr-4 py-2.5 rounded-full text-sm font-medium text-slate-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-6 text-center text-gray-400 text-sm">Loading insights...</div>
          ) : filteredThreads.length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-sm">No insights available. Add transactions to generate insights.</div>
          ) : (
            filteredThreads.map((thread, idx) => (
              <div
                key={thread.id}
                onClick={() => setActiveIndex(idx)}
                className={`p-4 cursor-pointer transition-colors border-b border-gray-50 dark:border-slate-800 flex gap-4 ${activeIndex === idx ? 'bg-gray-50 dark:bg-slate-800/50' : 'hover:bg-gray-50/50 dark:hover:bg-slate-800/30'}`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${thread.bg}`}>
                  {thread.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold text-slate-800 dark:text-gray-200 truncate">{thread.title}</span>
                    <span className="text-[10px] font-bold text-gray-400">{thread.time}</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-gray-400 truncate">{thread.preview}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail View */}
      <div className="hidden md:flex flex-1 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-[2rem] shadow-sm flex-col overflow-hidden">
        {isLoading || !activeThread ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            {isLoading ? "Loading..." : "Add transactions to see insights here."}
          </div>
        ) : (
          <>
            <div className="p-6 border-b border-gray-50 dark:border-slate-800 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${activeThread.bg}`}>
                {activeThread.icon}
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white">{activeThread.title}</h3>
                <p className="text-xs text-green-500 font-semibold">• Live Data</p>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              {activeThread.messages.map((bubble, i) => (
                <div key={i} className="flex justify-start">
                  <div className="max-w-[85%] p-4 rounded-2xl text-sm bg-[#f4f7fe] dark:bg-slate-800 text-slate-800 dark:text-gray-200 font-medium rounded-bl-sm whitespace-pre-line">
                    {bubble.text}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
