import { useEffect } from "react";
import { useModuleStore } from "@/stores/modules";

export default function Settings() {
  const { modules, load, toggle } = useModuleStore();

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Module Management
        </h3>
        <div className="space-y-4">
          {Object.entries(modules).map(([key, mod]) => (
            <div
              key={key}
              className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
            >
              <div>
                <p className="font-medium text-gray-900">{mod.title}</p>
                {mod.depends.length > 0 && (
                  <p className="text-xs text-gray-400">
                    Requires: {mod.depends.join(", ")}
                  </p>
                )}
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={mod.installed}
                  onChange={() => toggle(key, !mod.installed)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-primary-600 after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
          ))}
          {Object.keys(modules).length === 0 && (
            <p className="text-center text-gray-400 py-4">Loading...</p>
          )}
        </div>
      </div>
    </div>
  );
}
