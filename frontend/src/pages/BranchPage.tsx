import { useState, useEffect } from "react";
import { fetchApi, postApi } from "@/lib/api";
import type { Company, Branch } from "@/types";
import { Plus, Edit, Trash2, Save, X } from "lucide-react";

const defaultForm = {
  branch_name: "", company: "", branch_code: "", is_active: 1,
  branch_type: "", manager: "", phone: "", address: "",
  email: "", city: "", country: "",
};

export default function BranchPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);

  const load = async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        fetchApi<{ message: Branch[] }>("erpgalaxy.api.erpg_api.get_branches"),
        fetchApi<{ message: Company[] }>("erpgalaxy.api.erpg_api.get_companies"),
      ]);
      setBranches(bRes.message || []);
      setCompanies(cRes.message || []);
    } catch { setBranches([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    try {
      if (editing) {
        await postApi("erpgalaxy.api.erpg_api.update_branch", { name: editing, ...form });
      } else {
        await postApi("erpgalaxy.api.erpg_api.create_branch", form);
      }
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm);
      load();
    } catch (e) { alert("Error: " + (e as Error).message); }
  };

  const handleEdit = (b: Branch) => {
    setForm({
      branch_name: b.branch_name, company: b.company, branch_code: b.branch_code || "",
      is_active: b.is_active ?? 1, branch_type: b.branch_type || "", manager: b.manager || "",
      phone: b.phone || "", address: b.address || "", email: b.email || "",
      city: b.city || "", country: b.country || "",
    });
    setEditing(b.name);
    setShowForm(true);
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Delete this branch?")) return;
    await postApi("erpgalaxy.api.erpg_api.delete_branch", { name });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Branches</h2>
          <p className="text-gray-500 text-sm mt-1">Manage branch locations</p>
        </div>
        <button onClick={() => { setForm(defaultForm); setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm font-medium hover:bg-[#1a56db]/90">
          <Plus size={16} /> New Branch
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{editing ? "Edit" : "New"} Branch</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-500">Branch Name *</label>
                <input type="text" value={form.branch_name}
                  onChange={e => setForm({...form, branch_name: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Company *</label>
                <select value={form.company} onChange={e => setForm({...form, company: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="">-- Select --</option>
                  {companies.map(c => <option key={c.name} value={c.name}>{c.company_name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Branch Code</label>
                <input type="text" value={form.branch_code}
                  onChange={e => setForm({...form, branch_code: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Branch Type</label>
                <select value={form.branch_type} onChange={e => setForm({...form, branch_type: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="">--</option>
                  <option value="Head Office">Head Office</option>
                  <option value="Regional">Regional</option>
                  <option value="Branch">Branch</option>
                  <option value="Warehouse">Warehouse</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Manager</label>
                <input type="text" value={form.manager}
                  onChange={e => setForm({...form, manager: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Phone</label>
                <input type="text" value={form.phone}
                  onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Email</label>
                <input type="text" value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">City</label>
                <input type="text" value={form.city}
                  onChange={e => setForm({...form, city: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">Country</label>
                <input type="text" value={form.country}
                  onChange={e => setForm({...form, country: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-500">Address</label>
                <input type="text" value={form.address}
                  onChange={e => setForm({...form, address: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <input type="checkbox" id="is_active" checked={!!form.is_active}
                onChange={e => setForm({...form, is_active: e.target.checked ? 1 : 0})} />
              <label htmlFor="is_active" className="text-sm">Active</label>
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
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Company</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Manager</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">City</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {branches.map(b => (
                <tr key={b.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium">{b.branch_name}</td>
                  <td className="px-4 py-2.5">{b.company}</td>
                  <td className="px-4 py-2.5">{b.branch_type || "-"}</td>
                  <td className="px-4 py-2.5">{b.manager || "-"}</td>
                  <td className="px-4 py-2.5">{b.city || "-"}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${b.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {b.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button onClick={() => handleEdit(b)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(b.name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded ml-1"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {branches.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No branches yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
