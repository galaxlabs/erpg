import { useState, useEffect } from "react";
import { fetchApi, postApi } from "@/lib/api";
import type { AccountNode, Company } from "@/types";
import { BookOpen, ChevronRight, ChevronDown, Plus, Search, X, Save } from "lucide-react";

const defaultForm = {
  account_name: "", parent_account: "", root_type: "Asset",
  is_group: 0, account_number: "", account_type: "", company: "",
};

const rootTypes = ["Asset", "Liability", "Equity", "Income", "Expense"];

function TreeNode({ node, depth, onEdit }: { node: AccountNode; depth: number; onEdit: (n: AccountNode) => void }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className={`flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer text-sm ${depth === 0 ? "font-semibold bg-gray-50" : ""}`}
        style={{ paddingLeft: `${12 + depth * 20}px` }}
        onClick={() => hasChildren && setOpen(!open)}
      >
        {hasChildren ? (
          open ? <ChevronDown size={14} className="text-gray-400" /> : <ChevronRight size={14} className="text-gray-400" />
        ) : (
          <span className="w-3.5" />
        )}
        <BookOpen size={14} className="text-gray-400" />
        <span className="flex-1">{node.account_name}</span>
        {node.account_number && <span className="text-gray-400 text-xs">{node.account_number}</span>}
        <span className={`text-xs px-1.5 py-0.5 rounded ${node.is_group ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
          {node.is_group ? "Group" : "Account"}
        </span>
        {node.balance !== undefined && (
          <span className="text-xs font-medium tabular-nums">{node.balance.toLocaleString()}</span>
        )}
        <button onClick={(e) => { e.stopPropagation(); onEdit(node); }}
          className="p-1 text-blue-600 hover:bg-blue-50 rounded opacity-0 group-hover:opacity-100">
          <Plus size={12} />
        </button>
      </div>
      {open && hasChildren && (
        <div>
          {node.children!.map(child => (
            <TreeNode key={child.name} node={child} depth={depth + 1} onEdit={onEdit} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  const [accounts, setAccounts] = useState<AccountNode[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRootType, setFilterRootType] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const load = async () => {
    setLoading(true);
    try {
      const [aRes, cRes] = await Promise.all([
        fetchApi<{ message: AccountNode[] }>("accounting.api.coa.get_chart_of_accounts"),
        fetchApi<{ message: Company[] }>("erpgalaxy.api.erpg_api.get_companies"),
      ]);
      setAccounts(aRes.message || []);
      setCompanies(cRes.message || []);
    } catch { setAccounts([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    try {
      await postApi("accounting.api.accounts.create_account", form);
      setShowForm(false);
      setForm(defaultForm);
      load();
    } catch (e) { alert("Error: " + (e as Error).message); }
  };

  const filtered = filterRootType
    ? accounts.filter(a => a.root_type === filterRootType)
    : accounts;

  const searched = search
    ? filtered.filter(a => a.account_name.toLowerCase().includes(search.toLowerCase()))
    : filtered;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Chart of Accounts</h2>
          <p className="text-gray-500 text-sm mt-1">Manage your chart of accounts</p>
        </div>
        <button onClick={() => { setForm(defaultForm); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm font-medium hover:bg-[#1a56db]/90">
          <Plus size={16} /> New Account
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search accounts..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </div>
        <div className="flex gap-1">
          <button onClick={() => setFilterRootType("")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${!filterRootType ? "bg-[#1a56db] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            All
          </button>
          {rootTypes.map(rt => (
            <button key={rt} onClick={() => setFilterRootType(rt)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg ${filterRootType === rt ? "bg-[#1a56db] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
              {rt}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">New Account</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-500">Account Name *</label>
                <input type="text" value={form.account_name}
                  onChange={e => setForm({...form, account_name: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500">Root Type</label>
                  <select value={form.root_type} onChange={e => setForm({...form, root_type: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                    {rootTypes.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Account Type</label>
                  <select value={form.account_type} onChange={e => setForm({...form, account_type: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                    <option value="">--</option>
                    <option value="Bank">Bank</option>
                    <option value="Cash">Cash</option>
                    <option value="Receivable">Receivable</option>
                    <option value="Payable">Payable</option>
                    <option value="Equity">Equity</option>
                    <option value="Expense">Expense</option>
                    <option value="Income">Income</option>
                    <option value="Fixed Asset">Fixed Asset</option>
                    <option value="Tax">Tax</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500">Account Number</label>
                  <input type="text" value={form.account_number}
                    onChange={e => setForm({...form, account_number: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Company</label>
                  <select value={form.company} onChange={e => setForm({...form, company: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                    <option value="">--</option>
                    {companies.map(c => <option key={c.name} value={c.name}>{c.company_name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_group" checked={!!form.is_group}
                  onChange={e => setForm({...form, is_group: e.target.checked ? 1 : 0})} />
                <label htmlFor="is_group" className="text-sm">Is Group (has sub-accounts)</label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
              <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm">
                <Save size={14} /> Save
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? <div className="text-center py-12 text-gray-400">Loading...</div> : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {searched.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No accounts found</div>
          ) : (
            searched.map(acc => (
              <div key={acc.name} className="group">
                <TreeNode node={acc} depth={0} onEdit={(n) => {
                  setForm({
                    account_name: n.account_name, parent_account: n.name, root_type: n.root_type,
                    is_group: 0, account_number: "", account_type: "", company: "",
                  });
                  setShowForm(true);
                }} />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
