import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useModuleStore } from "@/stores/modules";
import { fetchApi } from "@/lib/api";
import type { ModuleWorkspace, AppWindow, AppDashboard } from "@/types";
import {
  Calculator,
  ShoppingCart,
  Wallet,
  MapPin,
  CreditCard,
  Users,
  LayoutDashboard,
  FileText,
  BarChart,
  Clock,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  calculator: <Calculator size={24} />,
  "shopping-cart": <ShoppingCart size={24} />,
  wallet: <Wallet size={24} />,
  "map-pin": <MapPin size={24} />,
  "credit-card": <CreditCard size={24} />,
  users: <Users size={24} />,
};

const colorMap: Record<string, string> = {
  blue: "bg-blue-500",
  green: "bg-green-500",
  orange: "bg-orange-500",
  teal: "bg-teal-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500",
};

const colorBgMap: Record<string, string> = {
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  green: "bg-green-50 text-green-700 border-green-200",
  orange: "bg-orange-50 text-orange-700 border-orange-200",
  teal: "bg-teal-50 text-teal-700 border-teal-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
  pink: "bg-pink-50 text-pink-700 border-pink-200",
};

export default function HomeWorkspace() {
  const navigate = useNavigate();
  const { modules } = useModuleStore();
  const [workspaces, setWorkspaces] = useState<Record<string, ModuleWorkspace>>({});

  useEffect(() => {
    fetchApi<{ message: Record<string, ModuleWorkspace> }>(
      "erpgalaxy.api.workspace.get_workspace"
    ).then((res) => setWorkspaces(res.message)).catch(() => {});
  }, []);

  const installedModules = Object.entries(modules).filter(([, m]) => m.installed);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Workspace</h2>
        <p className="text-gray-500 mt-1">Your ERP application center</p>
      </div>

      {installedModules.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <LayoutDashboard size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Welcome to ERPGalaxy</h3>
          <p className="text-sm text-gray-400 mb-4">
            Activate modules from the Dashboard to get started
          </p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-[#1a56db] text-white rounded-lg text-sm font-medium hover:bg-[#1a56db]/90"
          >
            Go to Dashboard
          </button>
        </div>
      )}

      {installedModules.map(([key, mod]) => {
        const ws = workspaces[key];
        if (!ws) return null;
        const Icon = iconMap[ws.icon] || <LayoutDashboard size={24} />;
        const badgeColor = colorMap[ws.color] || "bg-gray-500";
        const cardColor = colorBgMap[ws.color] || "bg-gray-50 text-gray-700 border-gray-200";

        return (
          <div key={key} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${badgeColor} flex items-center justify-center text-white`}>
                {Icon}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 capitalize">{mod.title}</h3>
                <p className="text-sm text-gray-400">
                  {ws.windows.length} windows &middot; {ws.dashboards.length} dashboards
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {ws.windows.map((w: AppWindow) => (
                <button
                  key={w.id}
                  onClick={() => navigate(`/${key}/windows/${w.id}`)}
                  className={`text-left p-4 rounded-xl border ${cardColor} hover:shadow-md transition-all`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <FileText size={16} />
                    <span className="font-semibold text-sm">{w.title}</span>
                  </div>
                  <p className="text-xs opacity-70 line-clamp-2">{w.description}</p>
                  {w.doctype && (
                    <span className="inline-block mt-2 text-[10px] font-mono bg-white/50 px-1.5 py-0.5 rounded">
                      {w.doctype}
                    </span>
                  )}
                </button>
              ))}

              {ws.dashboards.map((d: AppDashboard) => (
                <button
                  key={d.id}
                  onClick={() => navigate(`/${key}/dashboards/${d.id}`)}
                  className={`text-left p-4 rounded-xl border ${cardColor} hover:shadow-md transition-all`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart size={16} />
                    <span className="font-semibold text-sm">{d.title}</span>
                  </div>
                  <p className="text-xs opacity-70">{d.description || `${d.widgets.length} widgets`}</p>
                  <span className="inline-block mt-2 text-[10px] font-medium bg-white/50 px-1.5 py-0.5 rounded">
                    {d.widgets.length} widgets
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/${key}`)}
                className="text-xs font-medium text-[#1a56db] hover:underline"
              >
                Open {mod.title} &rarr;
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
