import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchApi } from "@/lib/api";
import type { KPIValue } from "@/types";
import {
  DollarSign, Users, CreditCard, TrendingUp, TrendingDown,
  RefreshCw, Plus, FileText, BarChart, ArrowRight,
} from "lucide-react";

export default function AccountingDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<Record<string, KPIValue>>({});
  const [recentTxns, setRecentTxns] = useState<any[]>([]);
  const [aging, setAging] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoints: Record<string, string> = {
        cash: "accounting.api.dashboards.get_kpi_cash_balance",
        ar: "accounting.api.dashboards.get_kpi_ar_total",
        ap: "accounting.api.dashboards.get_kpi_ap_total",
        netIncome: "accounting.api.dashboards.get_kpi_net_income",
      };
      const results: Record<string, KPIValue> = {};
      for (const [key, ep] of Object.entries(endpoints)) {
        try {
          const res = await fetchApi<{ message: KPIValue }>(ep);
          results[key] = res.message;
        } catch {
          results[key] = { value: 0, label: key, currency: "SAR" };
        }
      }
      setKpis(results);

      const txns = await fetchApi<{ message: any[] }>(
        "accounting.api.dashboards.get_recent_transactions",
        { limit: "5" }
      );
      setRecentTxns(txns.message || []);

      const ar = await fetchApi<{ message: any }>(
        "accounting.api.dashboards.get_ar_aging"
      );
      setAging(ar.message);

      const bal = await fetchApi<{ message: any }>(
        "accounting.api.dashboards.get_account_balance_summary"
      );
      setSummary(bal.message);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const formatAmt = (v: number) =>
    (v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const quickActions = [
    { label: "New Journal Entry", icon: FileText, path: "/accounting/journal-entries", color: "bg-blue-500" },
    { label: "New Account", icon: Plus, path: "/accounting/accounts", color: "bg-green-500" },
    { label: "Trial Balance", icon: BarChart, path: "/accounting/tabs", color: "bg-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Accounting Dashboard</h2>
          <p className="text-gray-500 mt-1 text-sm">Key financial KPIs and summaries</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/accounting/tabs")}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50"
          >
            Detailed Reports
          </button>
          <button
            onClick={fetchAll}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { key: "cash", icon: DollarSign, color: "text-green-600", bg: "bg-green-100" },
              { key: "ar", icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
              { key: "ap", icon: CreditCard, color: "text-orange-600", bg: "bg-orange-100" },
              { key: "netIncome", icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-100" },
            ].map(({ key, icon: Icon, color, bg }) => {
              const kpi = kpis[key];
              const isPositive = kpi?.positive !== false;
              return (
                <div key={key} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-500">{kpi?.label || key}</span>
                    <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center`}>
                      <Icon size={18} className={color} />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-gray-900">
                      {kpi?.currency || ""} {formatAmt(kpi?.value || 0)}
                    </span>
                    {key === "netIncome" && (
                      isPositive
                        ? <TrendingUp size={16} className="text-green-500" />
                        : <TrendingDown size={16} className="text-red-500" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {quickActions.map(action => (
              <button key={action.label} onClick={() => navigate(action.path)}
                className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg ${action.color} flex items-center justify-center text-white`}>
                    <action.icon size={16} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{action.label}</span>
                </div>
                <ArrowRight size={16} className="text-gray-400" />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Balance Summary</h3>
              {summary ? (
                <div className="space-y-3">
                  {[
                    { label: "Assets", value: summary.assets, color: "text-blue-600" },
                    { label: "Liabilities", value: summary.liabilities, color: "text-orange-600" },
                    { label: "Equity", value: summary.equity, color: "text-purple-600" },
                    { label: "Income", value: summary.income, color: "text-green-600" },
                    { label: "Expenses", value: summary.expenses, color: "text-red-600" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-600">{label}</span>
                      <span className={`text-sm font-semibold ${color}`}>
                        SAR {formatAmt(value)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No summary data</p>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AR Aging</h3>
              {aging ? (
                <div className="space-y-3">
                  {[
                    { label: "0-30 Days", key: "0-30", color: "text-green-600" },
                    { label: "31-60 Days", key: "31-60", color: "text-yellow-600" },
                    { label: "61-90 Days", key: "61-90", color: "text-orange-600" },
                    { label: "90+ Days", key: "90+", color: "text-red-600" },
                  ].map(({ label, key, color }) => (
                    <div key={key} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-600">{label}</span>
                      <span className={`text-sm font-semibold ${color}`}>
                        SAR {formatAmt(aging.totals?.[key] || 0)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                    <span className="text-sm font-bold text-gray-900">Total Outstanding</span>
                    <span className="text-sm font-bold text-gray-900">
                      SAR {formatAmt(aging.grand_total || 0)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No AR data</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
              <button onClick={() => navigate("/accounting/journal-entries")}
                className="text-sm text-[#1a56db] font-medium hover:underline">
                View All
              </button>
            </div>
            {recentTxns.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 font-medium text-gray-500">Date</th>
                    <th className="text-left py-2 font-medium text-gray-500">Type</th>
                    <th className="text-left py-2 font-medium text-gray-500">Reference</th>
                    <th className="text-right py-2 font-medium text-gray-500">Debit</th>
                    <th className="text-right py-2 font-medium text-gray-500">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentTxns.map((t: any) => (
                    <tr key={t.name} className="hover:bg-gray-50">
                      <td className="py-2">{t.posting_date}</td>
                      <td className="py-2">{t.entry_type}</td>
                      <td className="py-2 font-mono text-xs">{t.name}</td>
                      <td className="py-2 text-right">{formatAmt(t.total_debit)}</td>
                      <td className="py-2 text-right">{formatAmt(t.total_credit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">No transactions yet</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
