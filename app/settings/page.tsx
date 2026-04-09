"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/nextjs";
import { Check, Settings as SettingsIcon, BellRing, Lock, Shield, CreditCard } from "lucide-react";

export default function SettingsPage() {
  const { isSignedIn } = useAuth();
  const preferences = useQuery(api.users.getPreferences, isSignedIn ? {} : "skip");
  const setCurrency = useMutation(api.users.setCurrency);
  const setTheme = useMutation(api.users.setTheme);
  
  const [activeTab, setActiveTab] = useState("general");
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [selectedTheme, setSelectedTheme] = useState("light");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (preferences?.currency) {
      setSelectedCurrency(preferences.currency);
    }
    if (preferences?.theme) {
      setSelectedTheme(preferences.theme);
    }
  }, [preferences]);

  const handleCurrencyChange = async (currency: string) => {
    setSelectedCurrency(currency);
    if (isSignedIn) {
      await setCurrency({ currency });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const handleThemeChange = async (theme: string) => {
    setSelectedTheme(theme);
    if (isSignedIn) {
      await setTheme({ theme });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const tabs = [
    { id: "general", label: "General", icon: <SettingsIcon size={18} /> },
    { id: "notifications", label: "Notifications", icon: <BellRing size={18} /> },
    { id: "security", label: "Security & Privacy", icon: <Shield size={18} /> },
    { id: "billing", label: "Billing", icon: <CreditCard size={18} /> },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto w-full h-full flex flex-col gap-8">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h1>
      
      <div className="flex flex-col md:flex-row gap-8 flex-1">
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl font-medium transition-all text-sm ${
                activeTab === tab.id 
                  ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm" 
                  : "text-gray-500 hover:text-slate-700 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div className={activeTab === tab.id ? "text-slate-800 dark:text-white" : "text-gray-400"}>
                {tab.icon}
              </div>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm h-fit border border-transparent dark:border-slate-800">
          {activeTab === "general" && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">General Preferences</h2>
              
              <div className="flex flex-col gap-6">
                <div>
                  <label className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-3 block">Display Currency</label>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {["USD", "EUR", "GBP", "GYD"].map((currency) => (
                      <button
                        key={currency}
                        onClick={() => handleCurrencyChange(currency)}
                        className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                          selectedCurrency === currency 
                            ? "border-black bg-black text-white dark:bg-white dark:text-black shadow-md relative" 
                            : "border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700 text-slate-600 dark:text-gray-400"
                        }`}
                      >
                        <span className="font-bold">{currency}</span>
                        {selectedCurrency === currency && <Check size={18} className="text-white dark:text-black" />}
                      </button>
                    ))}
                  </div>
                  {isSaved && <p className="text-green-600 text-xs mt-3 font-semibold animate-in fade-in slide-in-from-bottom-2">Preferences saved successfully!</p>}
                </div>

                <hr className="border-gray-100 my-2" />

                <div>
                  <label className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-3 block">Theme</label>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleThemeChange("light")}
                      className={`flex-1 p-4 rounded-xl border-2 font-semibold flex items-center justify-center gap-2 transition-all ${
                        selectedTheme === "light" 
                          ? "border-black bg-black text-white dark:bg-white dark:text-black dark:border-white shadow-md relative" 
                          : "border-gray-100 hover:border-gray-200 text-slate-600 bg-white"
                      }`}
                    >
                       Light Mode
                       {selectedTheme === "light" && <Check size={18} className="text-white dark:text-black ml-2" />}
                    </button>
                    <button 
                      onClick={() => handleThemeChange("dark")}
                      className={`flex-1 p-4 rounded-xl border-2 font-semibold flex items-center justify-center gap-2 transition-all ${
                        selectedTheme === "dark" 
                          ? "border-indigo-500 bg-indigo-50 dark:bg-slate-800 dark:text-white dark:border-white text-indigo-700 shadow-md relative" 
                          : "border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:bg-slate-900 text-slate-600 dark:text-gray-400 bg-gray-50"
                      }`}
                    >
                       Dark Mode
                       {selectedTheme === "dark" && <Check size={18} className="text-indigo-700 dark:text-white ml-2" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="animate-in fade-in duration-300">
               <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Notification Settings</h2>
               <div className="flex flex-col gap-6">
                 {["Weekly Email Summary", "Budget Alerts", "Unusual Spending Warns", "Product Updates"].map((item, i) => (
                   <div key={i} className="flex items-center justify-between">
                     <div>
                       <div className="font-semibold text-sm text-slate-800 dark:text-white">{item}</div>
                       <div className="text-xs text-gray-500 mt-0.5">Receive notifications about {item.toLowerCase()}</div>
                     </div>
                     <div className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative ${i < 2 ? 'bg-black dark:bg-indigo-500' : 'bg-gray-200 dark:bg-slate-800'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${i < 2 ? 'left-6' : 'left-1'}`}></div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}
          
          {(activeTab === "security" || activeTab === "billing") && (
            <div className="flex flex-col items-center justify-center py-16 text-center animate-in fade-in duration-300">
               <div className="w-16 h-16 bg-[#f4f7fe] dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 mb-4">
                 <Lock size={24} />
               </div>
               <h3 className="text-slate-800 dark:text-white font-bold mb-2">Pro Feature</h3>
               <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[250px]">This functionality is locked in the current demo tier. Please upgrade to unlock.</p>
               <button className="mt-6 px-6 py-2.5 bg-black text-white dark:bg-white dark:text-black font-semibold text-sm rounded-full shadow-lg hover:bg-gray-800 transition-colors">
                  Upgrade to Pro
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
