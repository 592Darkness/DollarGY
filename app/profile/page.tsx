"use client";

import { UserProfile } from "@clerk/nextjs";

export default function ProfilePage() {
  return (
    <div className="p-8 flex items-start justify-center w-full min-h-full">
      <UserProfile 
        routing="hash"
        appearance={{
          elements: {
            rootBox: "w-full max-w-4xl shadow-sm rounded-3xl",
            card: "rounded-3xl shadow-none border border-transparent bg-white w-full",
            navbar: "rounded-l-3xl border-r border-gray-100",
            headerTitle: "font-bold text-slate-800 text-xl",
            headerSubtitle: "text-gray-500 font-medium font-sans",
            profileSectionTitleText: "font-semibold text-slate-800",
            badge: "bg-gray-100 text-slate-700 font-medium",
            formButtonPrimary: "bg-black text-white hover:bg-gray-800 transition-colors shadow-sm",
            formButtonReset: "text-gray-500 hover:bg-gray-50",
            navbarButton: "text-gray-500 hover:bg-gray-50 hover:text-black",
            profileSectionPrimaryButton: "text-indigo-600 hover:bg-indigo-50",
          }
        }}
      />
    </div>
  );
}
