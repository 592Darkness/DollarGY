"use client";

import { Briefcase, Home, User, Wallet, MessageSquare, LineChart, Settings, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-24 bg-white dark:bg-slate-900 flex flex-col items-center py-8 h-full rounded-r-3xl flex-shrink-0 shadow-sm z-10 border-r border-transparent dark:border-slate-800">
      <div className="bg-black text-white dark:bg-white dark:text-black p-3 rounded-2xl mb-12 shadow-lg">
        <Briefcase size={26} fill="currentColor" strokeWidth={1} />
      </div>
      <nav className="flex flex-col gap-8 text-gray-400 w-full items-center">
        <Link href="/">
          <button className={`p-3.5 rounded-2xl relative w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <Home size={24} fill={pathname === "/" ? "currentColor" : "none"} strokeWidth={pathname === "/" ? 1 : 2.5} />
            {pathname === "/" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
        <Link href="/profile">
          <button className={`p-3 rounded-2xl w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/profile" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <User size={24} strokeWidth={2.5} />
            {pathname === "/profile" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
        <Link href="/transactions">
          <button className={`p-3 rounded-2xl w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/transactions" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <Wallet size={24} strokeWidth={2.5} />
            {pathname === "/transactions" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
        <Link href="/categories">
          <button className={`p-3 rounded-2xl w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/categories" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <Tags size={24} strokeWidth={2.5} />
            {pathname === "/categories" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
        <Link href="/messages">
          <button className={`p-3 relative rounded-2xl w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/messages" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <MessageSquare size={24} strokeWidth={2.5} />
            <span className="absolute top-3 right-3 bg-red-500 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900"></span>
            {pathname === "/messages" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
        <Link href="/analytics">
          <button className={`p-3 rounded-2xl w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/analytics" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <LineChart size={24} strokeWidth={2.5} />
            {pathname === "/analytics" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
        <Link href="/settings" className="mt-auto">
          <button className={`p-3 rounded-2xl w-14 h-14 flex items-center justify-center transition-colors ${pathname === "/settings" ? "text-black bg-[#f4f7fe] dark:text-white dark:bg-slate-800" : "hover:text-black dark:hover:text-white"}`}>
            <Settings size={24} strokeWidth={2.5} />
            {pathname === "/settings" && <div className="absolute left-0 w-1 h-8 bg-black dark:bg-white rounded-r-full overflow-hidden top-1/2 -translate-y-1/2"></div>}
          </button>
        </Link>
      </nav>
    </div>
  );
}
