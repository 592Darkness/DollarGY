"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

export default function EarningSummary() {
  const { userId } = useAuth();
  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");

  const totalIncome = transactions?.filter(t => t.type === "income").reduce((acc, curr) => acc + curr.amount, 0) || 0;
  const totalExpense = transactions?.filter(t => t.type === "expense").reduce((acc, curr) => acc + curr.amount, 0) || 0;
  
  const balance = totalIncome - totalExpense;
  const savingsPct = totalIncome > 0 ? Math.max(0, Math.round((balance / totalIncome) * 100)) : 0;
  
  const data = [
    { name: "Savings", value: savingsPct },
    { name: "Other", value: 100 - savingsPct },
  ];
  const COLORS = ["#1f2937", "#f3f4f6"]; 

  const isLoading = transactions === undefined;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm flex-1 border border-transparent dark:border-slate-800">
      <h3 className="font-semibold text-lg mb-4 text-slate-800 dark:text-white">Earning Summary</h3>
      <div className="flex gap-6 items-center mb-6">
        <div className="w-24 h-24 sm:w-32 sm:h-32 relative">
          <ResponsiveContainer width="100%" height="100%" minWidth={80} minHeight={80}>
            <PieChart>
              <Pie
                data={data}
                innerRadius="65%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center font-bold text-lg text-slate-800 dark:text-white">
            {isLoading ? "--" : `${savingsPct}%`}
          </div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-bold mb-1 text-slate-800 dark:text-white">{isLoading ? "---" : formatCurrency(balance)}</div>
          <div className="text-gray-400 dark:text-gray-500 text-xs sm:text-sm mb-3 font-medium">Available Balance</div>
          <div className="inline-block bg-gray-100 dark:bg-slate-800 text-xs px-3 py-1 rounded-full font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700">
             ~ {savingsPct}% Savings
          </div>
        </div>
      </div>
      
      <div className="flex gap-6 mt-6 pt-6 border-t border-gray-100 dark:border-slate-800">
         <div className="flex-1">
             <div className="text-xs text-gray-400 dark:text-gray-500 mb-1 font-medium">Earning Ratio</div>
             <div className="flex justify-between items-center">
                 <span className="font-bold text-lg text-slate-800 dark:text-white">{isLoading ? "--" : formatCurrency(totalIncome)}</span>
                 <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-white">
                     <ArrowUpRight size={16} />
                 </div>
             </div>
         </div>
         <div className="w-px bg-gray-100 dark:bg-slate-800"></div>
         <div className="flex-1">
             <div className="text-xs text-gray-400 dark:text-gray-500 mb-1 font-medium">Spending Ratio</div>
             <div className="flex justify-between items-center">
                 <span className="font-bold text-lg text-slate-800 dark:text-white">{isLoading ? "--" : formatCurrency(totalExpense)}</span>
                 <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-white">
                     <ArrowDownRight size={16} />
                 </div>
             </div>
         </div>
      </div>
    </div>
  );
}
