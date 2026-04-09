"use client";

import dynamic from "next/dynamic";
import GoalsBudget from "@/components/GoalsBudget";
import RecentTransactions from "@/components/RecentTransactions";

const EarningSummary = dynamic(() => import("@/components/EarningSummary"), { ssr: false });
const PaymentStatistics = dynamic(() => import("@/components/PaymentStatistics"), { ssr: false });

export default function Home() {
  return (
    <div className="p-8 flex flex-col xl:flex-row gap-8">
        <div className="flex-1 flex flex-col gap-8">
           <div className="flex flex-col lg:flex-row gap-8">
              <EarningSummary />
              <PaymentStatistics />
           </div>
           <RecentTransactions />
        </div>
        <div className="w-full xl:w-[350px] flex flex-col gap-8 shrink-0">
            <GoalsBudget />
        </div>
    </div>
  );
}
