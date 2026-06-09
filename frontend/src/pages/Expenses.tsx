import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";

interface ExpenseRecord {
  name: string;
  expense_date: string;
  category: string;
  amount: number;
  status: string;
}

export default function Expenses() {
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchApi<{ message: ExpenseRecord[] }>("expenses.api.expenses_api.get_expenses")
      .then((res) => setExpenses(res.message))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Expenses</h2>
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {expenses.map((e) => (
                <tr key={e.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{e.expense_date}</td>
                  <td className="px-4 py-2">{e.category}</td>
                  <td className="px-4 py-2 text-right">{e.amount?.toFixed(2)}</td>
                  <td className="px-4 py-2 text-center">
                    <span
                      className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                        e.status === "Submitted"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {e.status}
                    </span>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                    No expenses yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
