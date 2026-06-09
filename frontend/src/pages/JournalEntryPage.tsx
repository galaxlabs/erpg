import { useState, useEffect } from "react";
import { fetchApi, postApi } from "@/lib/api";
import type { JournalEntry } from "@/types";
import { FileText, Plus, Save, X, Trash2 } from "lucide-react";

interface JERow {
  account: string;
  debit: number;
  credit: number;
}

const emptyRow = (): JERow => ({ account: "", debit: 0, credit: 0 });

export default function JournalEntryPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [accounts, setAccounts] = useState<{ name: string; account_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [postingDate, setPostingDate] = useState(new Date().toISOString().split("T")[0]);
  const [entryType, setEntryType] = useState("Journal Entry");
  const [remark, setRemark] = useState("");
  const [rows, setRows] = useState<JERow[]>([emptyRow(), emptyRow()]);

  const load = async () => {
    setLoading(true);
    try {
      const [eRes, aRes] = await Promise.all([
        fetchApi<{ message: JournalEntry[] }>("accounting.api.journal_entries.get_journal_entries"),
        fetchApi<{ message: { name: string; account_name: string }[] }>("accounting.api.coa.get_chart_of_accounts"),
      ]);
      setEntries(eRes.message || []);
      const flat: { name: string; account_name: string }[] = [];
      const flatten = (nodes: any[]) => {
        for (const n of nodes) {
          flat.push({ name: n.name, account_name: n.account_name });
          if (n.children) flatten(n.children);
        }
      };
      if (aRes.message) flatten(aRes.message);
      setAccounts(flat);
    } catch { setEntries([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const totalDebit = rows.reduce((s, r) => s + (Number(r.debit) || 0), 0);
  const totalCredit = rows.reduce((s, r) => s + (Number(r.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  const addRow = () => setRows([...rows, emptyRow()]);

  const removeRow = (idx: number) => {
    if (rows.length <= 2) return;
    setRows(rows.filter((_, i) => i !== idx));
  };

  const updateRow = (idx: number, field: keyof JERow, value: string) => {
    const updated = [...rows];
    if (field === "account") {
      updated[idx].account = value;
    } else {
      updated[idx][field] = Number(value) || 0;
    }
    setRows(updated);
  };

  const handleSubmit = async () => {
    if (!isBalanced) { alert("Debits must equal credits"); return; }
    try {
      await postApi("accounting.api.journal_entries.create_journal_entry", {
        posting_date: postingDate,
        entry_type: entryType,
        remark,
        accounts: rows.filter(r => r.account),
      });
      setShowForm(false);
      setRows([emptyRow(), emptyRow()]);
      setRemark("");
      load();
    } catch (e) { alert("Error: " + (e as Error).message); }
  };

  const handleCancel = async (name: string) => {
    if (!confirm("Cancel this journal entry?")) return;
    await postApi("accounting.api.journal_entries.cancel_journal_entry", { name });
    load();
  };

  const statusBadge = (entry: JournalEntry) => {
    if (entry.docstatus === 1) return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700">Submitted</span>;
    if (entry.docstatus === 2) return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-700">Cancelled</span>;
    return <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">Draft</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Journal Entries</h2>
          <p className="text-gray-500 text-sm mt-1">Record financial transactions</p>
        </div>
        <button onClick={() => { setShowForm(true); setRows([emptyRow(), emptyRow()]); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm font-medium hover:bg-[#1a56db]/90">
          <Plus size={16} /> New Journal Entry
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">New Journal Entry</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="text-xs font-medium text-gray-500">Posting Date</label>
                <input type="date" value={postingDate} onChange={e => setPostingDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Entry Type</label>
                <select value={entryType} onChange={e => setEntryType(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="Journal Entry">Journal Entry</option>
                  <option value="Payment Entry">Payment Entry</option>
                  <option value="Credit Note">Credit Note</option>
                  <option value="Debit Note">Debit Note</option>
                  <option value="Contra Entry">Contra Entry</option>
                  <option value="Depreciation">Depreciation</option>
                  <option value="Exchange Rate Revaluation">Exchange Rate Revaluation</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Remark</label>
                <input type="text" value={remark} onChange={e => setRemark(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 w-1/2">Account</th>
                    <th className="text-right px-3 py-2 font-medium text-gray-600">Debit</th>
                    <th className="text-right px-3 py-2 font-medium text-gray-600">Credit</th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5">
                        <select value={row.account} onChange={e => updateRow(idx, "account", e.target.value)}
                          className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm">
                          <option value="">-- Select Account --</option>
                          {accounts.map(a => <option key={a.name} value={a.name}>{a.account_name}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-1.5">
                        <input type="number" step="0.01" value={row.debit || ""}
                          onChange={e => updateRow(idx, "debit", e.target.value)}
                          className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm text-right" />
                      </td>
                      <td className="px-3 py-1.5">
                        <input type="number" step="0.01" value={row.credit || ""}
                          onChange={e => updateRow(idx, "credit", e.target.value)}
                          className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm text-right" />
                      </td>
                      <td className="px-1 py-1.5">
                        <button onClick={() => removeRow(idx)} className="p-1 text-red-400 hover:bg-red-50 rounded">
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 border-t border-gray-200">
                  <tr>
                    <td className="px-3 py-2 font-semibold text-sm">Total</td>
                    <td className="px-3 py-2 text-right font-semibold text-sm">{totalDebit.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-sm">{totalCredit.toFixed(2)}</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="flex items-center justify-between mt-3">
              <button onClick={addRow} className="text-sm text-[#1a56db] font-medium hover:underline">+ Add Row</button>
              {!isBalanced && (
                <span className="text-xs text-red-500">Debit ({totalDebit.toFixed(2)}) ≠ Credit ({totalCredit.toFixed(2)})</span>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
              <button onClick={handleSubmit} className="flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm">
                <Save size={14} /> Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? <div className="text-center py-12 text-gray-400">Loading...</div> : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Entry Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Reference</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Debit</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Credit</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {entries.map(je => (
                <tr key={je.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5">{je.posting_date}</td>
                  <td className="px-4 py-2.5">{je.entry_type}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{je.name}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{je.total_debit.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{je.total_credit.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-center">{statusBadge(je)}</td>
                  <td className="px-4 py-2.5 text-right">
                    {je.docstatus === 0 && (
                      <button onClick={() => handleCancel(je.name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                        <X size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No journal entries yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
