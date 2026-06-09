import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchApi, postApi } from "@/lib/api";
import type {
  TrialBalanceRow,
  BalanceSheetData,
  PnLData,
  AccountNode,
  JournalEntry,
  COATemplate,
  FiscalYear,
} from "@/types";

type Tab =
  | "trial"
  | "bs"
  | "pnl"
  | "coa"
  | "coa_onboard"
  | "je"
  | "fy";

export default function Accounting() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("trial");
  const [trial, setTrial] = useState<TrialBalanceRow[]>([]);
  const [bs, setBs] = useState<BalanceSheetData | null>(null);
  const [pnl, setPnl] = useState<PnLData | null>(null);
  const [coaTree, setCoaTree] = useState<AccountNode[]>([]);
  const [templates, setTemplates] = useState<COATemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState("GAAP");
  const [jes, setJes] = useState<JournalEntry[]>([]);
  const [fiscalYears, setFiscalYears] = useState<FiscalYear[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        if (tab === "trial") {
          const res = await fetchApi<{ message: TrialBalanceRow[] }>(
            "accounting.api.accounts.trial_balance"
          );
          setTrial(res.message);
        } else if (tab === "bs") {
          const res = await fetchApi<{ message: BalanceSheetData }>(
            "accounting.api.accounts.balance_sheet"
          );
          setBs(res.message);
        } else if (tab === "pnl") {
          const res = await fetchApi<{ message: PnLData }>(
            "accounting.api.accounts.profit_loss"
          );
          setPnl(res.message);
        } else if (tab === "coa") {
          const res = await fetchApi<{ message: { tree: AccountNode[] } }>(
            "accounting.api.coa.get_chart_of_accounts"
          );
          setCoaTree(res.message.tree);
        } else if (tab === "coa_onboard") {
          const res = await fetchApi<{ message: COATemplate[] }>(
            "accounting.api.coa.get_templates"
          );
          setTemplates(res.message);
        } else if (tab === "je") {
          const res = await fetchApi<{ message: JournalEntry[] }>(
            "accounting.api.journal_entries.get_journal_entries"
          );
          setJes(res.message);
        } else if (tab === "fy") {
          const res = await fetchApi<{ message: FiscalYear[] }>(
            "accounting.api.fiscal_years.get_fiscal_years"
          );
          setFiscalYears(res.message);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tab]);

  const handleOnboard = async () => {
    try {
      setLoading(true);
      const res = await postApi<{ message: { created: string[]; template: string } }>(
        "accounting.api.coa.onboard",
        { template: selectedTemplate }
      );
      setMessage(
        `Created ${res.message.created.length} accounts for ${res.message.template}`
      );
      setTab("coa");
    } catch (e) {
      setMessage("Error: " + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const renderTree = (nodes: AccountNode[], depth = 0) => (
    <div className="space-y-0.5">
      {nodes.map((node) => (
        <div key={node.name}>
          <div
            className="flex items-center gap-2 py-1 px-2 rounded hover:bg-gray-50 text-sm"
            style={{ paddingLeft: `${depth * 20 + 8}px` }}
          >
            <span className={node.is_group ? "font-semibold text-gray-900" : "text-gray-600"}>
              {node.account_name}
            </span>
            {node.account_number && (
              <span className="text-xs text-gray-400 font-mono">{node.account_number}</span>
            )}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              node.root_type === "Asset" ? "bg-blue-100 text-blue-700" :
              node.root_type === "Liability" ? "bg-yellow-100 text-yellow-700" :
              node.root_type === "Equity" ? "bg-purple-100 text-purple-700" :
              node.root_type === "Income" ? "bg-green-100 text-green-700" :
              "bg-red-100 text-red-700"
            }`}>
              {node.root_type}
            </span>
          </div>
          {node.children && renderTree(node.children, depth + 1)}
        </div>
      ))}
    </div>
  );

  const tabs: { key: Tab; label: string }[] = [
    { key: "trial", label: "Trial Balance" },
    { key: "bs", label: "Balance Sheet" },
    { key: "pnl", label: "P&L" },
    { key: "coa", label: "Chart of Accounts" },
    { key: "coa_onboard", label: "COA Setup" },
    { key: "je", label: "Journal Entries" },
    { key: "fy", label: "Fiscal Years" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Accounting Reports</h2>
        <button
          onClick={() => navigate("/accounting")}
          className="px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm font-medium hover:bg-[#1a56db]/90"
        >
          Dashboard
        </button>
      </div>

      {message && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-sm">
          {message}
          <button onClick={() => setMessage(null)} className="ml-2 font-bold">&times;</button>
        </div>
      )}

      <div className="flex gap-2 border-b border-gray-200 pb-2 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              tab === t.key
                ? "bg-[#1a56db]/10 text-[#1a56db] border-b-2 border-[#1a56db]"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : tab === "trial" ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Account</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Debit</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Credit</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {trial.map((row) => (
                <tr key={row.account} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{row.account_name}</td>
                  <td className="px-4 py-2 text-right">{row.debit.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right">{row.credit.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right font-medium">{row.balance.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "bs" && bs ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["assets", "liabilities", "equity"] as const).map((section) => (
            <div
              key={section}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <h3 className="text-lg font-semibold text-gray-900 capitalize mb-3">
                {section}
              </h3>
              <div className="space-y-2">
                {bs[section].accounts.map((a) => (
                  <div key={a.account} className="flex justify-between text-sm">
                    <span className="text-gray-600">{a.account_name}</span>
                    <span className="font-medium">{a.balance.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>{bs[section].total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "pnl" && pnl ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Income</h3>
            {pnl.income.accounts.map((a) => (
              <div key={a.account} className="flex justify-between text-sm py-1">
                <span className="text-gray-600">{a.account_name}</span>
                <span>{a.balance.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-200 mt-2">
              <span>Total Income</span>
              <span>{pnl.income.total.toFixed(2)}</span>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Expenses</h3>
            {pnl.expenses.accounts.map((a) => (
              <div key={a.account} className="flex justify-between text-sm py-1">
                <span className="text-gray-600">{a.account_name}</span>
                <span>{a.balance.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-200 mt-2">
              <span>Total Expenses</span>
              <span>{pnl.expenses.total.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex justify-between text-lg font-bold pt-4 border-t-2 border-gray-300">
            <span>Net Profit</span>
            <span className={pnl.net_profit >= 0 ? "text-green-600" : "text-red-600"}>
              {pnl.net_profit.toFixed(2)}
            </span>
          </div>
        </div>
      ) : tab === "coa" ? (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Chart of Accounts</h3>
          {coaTree.length > 0 ? renderTree(coaTree) : (
            <p className="text-gray-400 text-center py-8">
              No accounts yet. Run COA Setup first.
            </p>
          )}
        </div>
      ) : tab === "coa_onboard" ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Chart of Accounts Setup</h3>
          <p className="text-sm text-gray-500 mb-4">
            Select an accounting standard to seed your chart of accounts.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
            {templates.map((tpl) => (
              <button
                key={tpl.key}
                onClick={() => setSelectedTemplate(tpl.key)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedTemplate === tpl.key
                    ? "border-[#1a56db] bg-[#1a56db]/5 ring-1 ring-[#1a56db]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <p className="font-semibold text-gray-900 text-sm">{tpl.title}</p>
                <p className="text-xs text-gray-400 mt-1">{tpl.currency}</p>
              </button>
            ))}
          </div>
          <button
            onClick={handleOnboard}
            disabled={loading}
            className="px-6 py-2 bg-[#1a56db] text-white rounded-lg hover:bg-[#1a56db]/90 text-sm font-medium disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Chart of Accounts"}
          </button>
        </div>
      ) : tab === "je" ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">#</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Debit</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Credit</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {jes.map((je) => (
                <tr key={je.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-mono text-xs">{je.name}</td>
                  <td className="px-4 py-2">{je.posting_date}</td>
                  <td className="px-4 py-2">{je.entry_type}</td>
                  <td className="px-4 py-2 text-right">{je.total_debit?.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right">{je.total_credit?.toFixed(2)}</td>
                  <td className="px-4 py-2 text-center">
                    <span className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                      je.docstatus === 1 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {je.docstatus === 1 ? "Submitted" : "Draft"}
                    </span>
                  </td>
                </tr>
              ))}
              {jes.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">No journal entries</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : tab === "fy" ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Year</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Start</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">End</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fiscalYears.map((fy) => (
                <tr key={fy.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{fy.year}</td>
                  <td className="px-4 py-2">{fy.year_start_date}</td>
                  <td className="px-4 py-2">{fy.year_end_date}</td>
                  <td className="px-4 py-2 text-center">
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-700">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
              {fiscalYears.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">No fiscal years</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
