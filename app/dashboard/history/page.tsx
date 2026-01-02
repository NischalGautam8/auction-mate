"use client";

import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function HistoryPage() {
  const transactions = [
    {
      id: 1,
      type: "sale",
      title: "Sold: Vintage Film Camera",
      date: "Oct 24, 2023",
      amount: 250.0,
    },
    {
      id: 2,
      type: "purchase",
      title: "Bought: Mechanical Keyboard Keycaps",
      date: "Oct 21, 2023",
      amount: -45.0,
    },
    {
      id: 3,
      type: "sale",
      title: "Sold: Gaming Monitor",
      date: "Oct 18, 2023",
      amount: 320.0,
    },
    {
      id: 4,
      type: "purchase",
      title: "Bought: Designer Watch",
      date: "Oct 15, 2023",
      amount: -1250.0,
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Sales History</h1>
        <p className="text-gray-600">
          View all your past transactions and earnings.
        </p>
      </div>

      <Card>
        <div className="p-6 border-b">
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Sales</p>
              <p className="text-2xl font-bold text-green-600">$3,450.00</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Purchases</p>
              <p className="text-2xl font-bold text-gray-900">$1,895.00</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Net Earnings</p>
              <p className="text-2xl font-bold text-blue-600">$1,555.00</p>
            </div>
          </div>
        </div>
        <div className="divide-y">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="p-6 flex items-center gap-4 hover:bg-gray-50 transition"
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  transaction.type === "sale" ? "bg-green-100" : "bg-blue-100"
                }`}
              >
                {transaction.type === "sale" ? (
                  <TrendingUp className="h-6 w-6 text-green-600" />
                ) : (
                  <TrendingDown className="h-6 w-6 text-blue-600" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold">{transaction.title}</p>
                <p className="text-sm text-gray-600">{transaction.date}</p>
              </div>
              <p
                className={`text-lg font-bold ${
                  transaction.amount > 0 ? "text-green-600" : "text-gray-900"
                }`}
              >
                {transaction.amount > 0 ? "+" : ""}${Math.abs(transaction.amount).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
