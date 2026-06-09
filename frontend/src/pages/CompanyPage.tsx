import { useState, useEffect } from "react";
import { fetchApi, postApi } from "@/lib/api";
import type { Company } from "@/types";
import { Plus, Edit, Trash2, Save, X } from "lucide-react";

const defaultForm = {
  company_name: "", company_abbr: "", domain: "", country: "",
  default_currency: "SAR", coa_template: "", fiscal_year_start: "", fiscal_year_end: "",
  enable_accounting: 1, phone: "", email: "", website: "",
};

export default function CompanyPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchApi<{ message: Company[] }>("erpgalaxy.api.erpg_api.get_companies");
      setCompanies(res.message || []);
    } catch { setCompanies([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    try {
      if (editing) {
        await postApi("erpgalaxy.api.erpg_api.update_company", { name: editing, ...form });
      } else {
        await postApi("erpgalaxy.api.erpg_api.create_company", form);
      }
      setShowForm(false);
      setEditing(null);
      setForm(defaultForm);
      load();
    } catch (e) { alert("Error: " + (e as Error).message); }
  };

  const handleEdit = (c: Company) => {
    setForm({
      company_name: c.company_name, company_abbr: c.company_abbr, domain: c.domain || "",
      country: c.country || "", default_currency: c.default_currency || "SAR",
      coa_template: c.coa_template || "", fiscal_year_start: c.fiscal_year_start || "",
      fiscal_year_end: c.fiscal_year_end || "", enable_accounting: c.enable_accounting || 1,
      phone: c.phone || "", email: c.email || "", website: c.website || "",
    });
    setEditing(c.name);
    setShowForm(true);
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Delete this company?")) return;
    await postApi("erpgalaxy.api.erpg_api.delete_company", { name });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Companies</h2>
          <p className="text-gray-500 text-sm mt-1">Manage your organizations</p>
        </div>
        <button onClick={() => { setForm(defaultForm); setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white rounded-lg text-sm font-medium hover:bg-[#1a56db]/90">
          <Plus size={16} /> New Company
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{editing ? "Edit" : "New"} Company</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[{ key: "company_name", label: "Company Name", reqd: true },
                { key: "company_abbr", label: "Abbreviation", reqd: true },
                { key: "domain", label: "Domain", type: "select", options: ["","Transportation","Retail","Services","Manufacturing"] },
                { key: "country", label: "Country" },
                { key: "default_currency", label: "Currency" },
                { key: "coa_template", label: "COA Template", type: "select", options: ["","GAAP","IFRS","KSA","UK","SKR03","PCG","NGO","PK","MY","UAE"] },
                { key: "fiscal_year_start", label: "FY Start", type: "date" },
                { key: "fiscal_year_end", label: "FY End", type: "date" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-medium text-gray-500">{f.label}</label>
                  {f.type === "select" ? (
                    <select value={(form as any)[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                      {(f.options || []).map(o => <option key={o} value={o}>{o || "--"}</option>)}
                    </select>
                  ) : (
                    <input type={f.type || "text"} value={(form as any)[f.key]}
                      onChange={e => setForm({...form, [f.key]: e.target.value})}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-3">
              <input type="checkbox" id="enable_acct" checked={!!form.enable_accounting}
                onChange={e => setForm({...form, enable_accounting: e.target.checked ? 1 : 0})} />
              <label htmlFor="enable_acct" className="text-sm">Enable Accounting</label>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-3">
              {["phone","email","website"].map(k => (
                <div key={k}>
                  <label className="text-xs font-medium text-gray-500 capitalize">{k}</label>
                  <input type="text" value={(form as any)[k]}
                    onChange={e => setForm({...form, [k]: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1" />
                </div>
              ))}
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Abbr</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Country</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">COA</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Currency</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map(c => (
                <tr key={c.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium">{c.company_name}</td>
                  <td className="px-4 py-2.5">{c.company_abbr}</td>
                  <td className="px-4 py-2.5">{c.country}</td>
                  <td className="px-4 py-2.5">{c.coa_template}</td>
                  <td className="px-4 py-2.5">{c.default_currency}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button onClick={() => handleEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(c.name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded ml-1"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {companies.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">No companies yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
