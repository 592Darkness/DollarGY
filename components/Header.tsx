"use client";

import { Search, Bell, Info, DollarSign, TrendingDown } from "lucide-react";
import { UserButton, SignInButton, useAuth } from "@clerk/nextjs";
import { useState, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function Header() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const transactions = useQuery(api.transactions.getTransactions, userId ? {} : "skip");
  const categories = useQuery(api.categories.getCategories, userId ? {} : "skip");
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Build notifications from real transactions (most recent ones)
  const notifications = (() => {
    if (!transactions || !categories) return [];

    return transactions.slice(0, 5).map((tx) => {
      const cat = categories.find(c => c._id === tx.categoryId);
      const isIncome = tx.type === "income";
      const currencyStr = preferences?.currency || "USD";
      const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: currencyStr === "GYD" ? "USD" : currencyStr }).format(tx.amount);

      return {
        id: tx._id,
        title: isIncome
          ? `${amount} received in ${cat?.name || "Income"}`
          : `${amount} spent on ${cat?.name || "Expense"}`,
        time: timeAgo(tx.date),
        icon: isIncome ? <DollarSign size={16} /> : <TrendingDown size={16} />,
        iconBg: isIncome ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500",
      };
    });
  })();

  const notifCount = notifications.length;

  return (
    <header className="px-8 mt-8 flex justify-between items-center w-full">
      <div className="relative w-[400px]">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Hi User, what are you looking for?" 
          className="w-full bg-white dark:bg-slate-900 pl-12 pr-6 py-3.5 rounded-full shadow-sm text-sm font-medium placeholder-gray-400 dark:placeholder-gray-500 text-slate-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-50 dark:focus:ring-slate-800 border-none"
        />
      </div>
      <div className="flex items-center gap-6 relative" ref={notifRef}>
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className={`relative text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white p-2 rounded-full shadow-sm w-11 h-11 flex justify-center items-center transition-colors ${showNotifications ? 'bg-gray-100 dark:bg-slate-800' : 'bg-white dark:bg-slate-900'}`}
        >
          <Bell size={20} strokeWidth={2.5} />
          {notifCount > 0 && (
            <span className="absolute top-2 right-2 bg-red-500 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900"></span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute top-14 right-16 w-80 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-4 border-b border-gray-50 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white">Notifications</h3>
              {notifCount > 0 && (
                <span className="text-xs font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                  {notifCount} Recent
                </span>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-sm">No recent activity</div>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className="p-4 border-b border-gray-50 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors flex gap-3 cursor-pointer">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${notif.iconBg.replace('bg-green-50', 'bg-green-50 dark:bg-green-900/30').replace('bg-red-50', 'bg-red-50 dark:bg-red-900/30')}`}>
                      {notif.icon}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-gray-200">{notif.title}</h4>
                      <p className="text-xs text-gray-400 mt-1 font-medium">{notif.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        
        {isLoaded && isSignedIn ? (
          <div className="p-1 bg-white dark:bg-slate-900 rounded-full shadow-sm w-12 h-12 flex justify-center items-center">
             <UserButton appearance={{ elements: { userButtonAvatarBox: "w-10 h-10" } }} />
          </div>
        ) : isLoaded ? (
          <SignInButton mode="modal">
            <button className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-colors shadow-lg">Sign In</button>
          </SignInButton>
        ) : (
          <div className="w-24 h-10 animate-pulse bg-gray-200 rounded-full"></div>
        )}
      </div>
    </header>
  );
}
