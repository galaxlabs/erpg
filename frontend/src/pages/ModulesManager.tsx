import { useEffect } from "react";
import { useModuleStore } from "@/stores/modules";

const moduleColors: Record<string, string> = {
  accounting: "blue",
  sales: "green",
  expenses: "orange",
  payments: "purple",
  geo: "teal",
  hr: "pink",
};

export default function ModulesManager() {
  const { modules, detail, load, loadDetail, toggle } = useModuleStore();

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (key: string, install: boolean) => {
    await toggle(key, install);
    if (install) loadDetail(key);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Module Manager</h2>
        <p className="text-gray-500 mt-1">
          Activate, deactivate, and manage ERPGalaxy modules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(modules).map(([key, mod]) => {
          const color = moduleColors[key] || "gray";
          return (
            <div
              key={key}
              className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${
                mod.installed ? `ring-1 ring-${color}-200` : ""
              }`}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{mod.title}</h3>
                    {mod.depends?.length > 0 && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        Requires: {mod.depends.join(", ")}
                      </p>
                    )}
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={mod.installed}
                      onChange={() => handleToggle(key, !mod.installed)}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-[#1a56db] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                  </label>
                </div>

                {mod.installed && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => loadDetail(key)}
                      className="text-xs text-[#1a56db] hover:underline mb-2"
                    >
                      Show details &rarr;
                    </button>
                    {detail?.key === key && detail.features && (
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {Object.entries(detail.features).map(([fkey, feat]) => (
                          <div
                            key={fkey}
                            className="flex items-center gap-2 px-2 py-1.5 bg-gray-50 rounded-lg text-xs"
                          >
                            <span className="text-gray-600">{feat.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
