import RecentTransactions from "@/components/RecentTransactions";

export default function TransactionsPage() {
  return (
    <div className="p-8 flex flex-col gap-8 h-full max-w-5xl mx-auto w-full">
      <RecentTransactions />
    </div>
  );
}
