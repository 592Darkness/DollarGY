"use client";

import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function PaymentStatistics() {
  const { userId } = useAuth();
  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");

  const currencyStr = preferences?.currency || "USD";
  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr }).format(amount);
  }

  // Aggregate past transactions by day of the week
  const getChartData = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dataMap: Record<string, number> = {
      'Sun': 0, 'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0
    };

    if (transactions) {
      transactions.forEach(t => {
        if (t.type === 'expense') {
          const dateObj = new Date(t.date);
          const dayName = days[dateObj.getDay()];
          dataMap[dayName] += t.amount;
        }
      });
    }

    return days.map(day => ({ name: day, uv: dataMap[day] }));
  };

  const data = getChartData();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm flex-1 relative hidden md:block border border-transparent dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white">Payment Statistics</h3>
          <select className="bg-[#f4f7fe] dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full px-4 py-1.5 text-xs font-semibold outline-none border-none cursor-pointer">
             <option>This Week</option>
             <option>Last Week</option>
          </select>
      </div>
      <div className="h-[180px] w-full relative">
        <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
          <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#e5e7eb" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#e5e7eb" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af', fontWeight: 500}} dy={10} />
            <Tooltip 
              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--color-background)', color: 'var(--color-foreground)' }}
              formatter={(value) => [formatCurrency(Number(value)), 'Spent']}
            />
            <Area type="monotone" dataKey="uv" stroke="#9ca3af" strokeWidth={3} fillOpacity={1} fill="url(#colorUv)" className="dark:stroke-slate-100" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
