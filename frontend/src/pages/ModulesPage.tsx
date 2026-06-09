import { useEffect, useState } from "react";
import { fetchApi, postApi } from "@/lib/api";
import type { ErpgModule } from "@/types";
import { Package, CheckCircle, XCircle, RefreshCw, ChevronDown, ChevronRight } from "lucide-react";

const moduleIcons: Record<string, string> = {
  accounting: "Calculator", sales: "ShoppingCart", expenses: "Wallet",
  hr: "Users", inventory: "Package", manufacturing: "Settings",
  projects: "FileText", crm: "Users",
};

const moduleColors: Record<string, string> = {
  accounting: "bg-blue-500", sales: "bg-green-500", expenses: "bg-orange-500",
  hr: "bg-purple-500", inventory: "bg-teal-500", manufacturing: "bg-pink-500",
  projects: "bg-indigo-500", crm: "bg-cyan-500",
};

export default function ModulesPage() {
  const [modules, setModules] = useState<ErpgModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [detailProgress, setDetailProgress] = useState<Record<string, number>>({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchApi<{ message: ErpgModule[] }>("erpgalaxy.api.erpg_api.get_modules");
      setModules(res.message || []);
    } catch { setModules([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (key: string, currentlyInstalled: boolean) => {
    setToggling(key);
    try {
      await postApi("erpgalaxy.api.erpg_api.toggle_module", { module: key, install: !currentlyInstalled });
      await load();
    } catch (e) {
      alert("Error: " + (e as Error).message);
    }
    setToggling(null);
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading modules...</div>;
  }

  const installedCount = modules.filter(m => m.installed).length;
  const totalCount = modules.length;
  const progress = totalCount > 0 ? Math.round((installedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Modules</h2>
          <p className="text-gray-500 text-sm mt-1">Install and manage ERP modules</p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Onboarding Progress</span>
          <span className="text-sm text-gray-500">{installedCount} / {totalCount} modules installed</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-[#1a56db] h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {progress === 100 ? "All modules installed!" : `${progress}% complete - ${totalCount - installedCount} modules remaining`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {modules.map(mod => {
          const isOn = mod.installed;
          return (
            <div key={mod.title} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg ${moduleColors[mod.title.toLowerCase()] || "bg-gray-500"} flex items-center justify-center text-white`}>
                    <Package size={20} />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={isOn} disabled={toggling === mod.title}
                      onChange={() => handleToggle(mod.title.toLowerCase(), isOn)}
                      className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#1a56db]" />
                  </label>
                </div>
                <h3 className="font-semibold text-gray-900 capitalize">{mod.title}</h3>
                <div className="flex items-center gap-2 mt-2">
                  {isOn ? (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle size={12} /> Installed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <XCircle size={12} /> Not Installed
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setExpanded(expanded === mod.title ? null : mod.title)}
                className="w-full flex items-center justify-center gap-1 py-2 text-xs text-gray-400 hover:bg-gray-50 border-t border-gray-100">
                {expanded === mod.title ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                Details
              </button>
              {expanded === mod.title && (
                <div className="px-5 pb-4 text-xs text-gray-500 space-y-1">
                  <p>Module key: {mod.title.toLowerCase()}</p>
                  {detailProgress[mod.title] !== undefined && (
                    <p>Setup progress: {detailProgress[mod.title]}%</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
