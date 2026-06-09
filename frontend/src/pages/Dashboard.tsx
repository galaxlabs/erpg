import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useModuleStore } from "@/stores/modules";
import {
  Calculator,
  ShoppingCart,
  Wallet,
  MapPin,
  CreditCard,
  Users,
  Package,
} from "lucide-react";

const moduleConfig: Record<string, { icon: React.ReactNode; color: string; desc: string }> = {
  accounting: {
    icon: <Calculator size={32} />,
    color: "text-blue-500",
    desc: "Chart of accounts, JEs, financial reports",
  },
  sales: {
    icon: <ShoppingCart size={32} />,
    color: "text-green-500",
    desc: "Customers, invoices, payment collection",
  },
  expenses: {
    icon: <Wallet size={32} />,
    color: "text-orange-500",
    desc: "Expense claims, approvals, reports",
  },
  payments: {
    icon: <CreditCard size={32} />,
    color: "text-purple-500",
    desc: "Payment gateways, bank accounts",
  },
  geo: {
    icon: <MapPin size={32} />,
    color: "text-teal-500",
    desc: "Countries, regions, tax zones",
  },
  hr: {
    icon: <Users size={32} />,
    color: "text-pink-500",
    desc: "Employees, payroll, attendance",
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { modules, load, toggle, detail, loadDetail } = useModuleStore();

  useEffect(() => {
    load();
  }, [load]);

  const entries = Object.entries(modules);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">
          Welcome to ERPGalaxy. Activate modules and manage your business.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {entries.map(([key, mod]) => {
          const cfg = moduleConfig[key];
          return (
            <div
              key={key}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={cfg?.color || "text-gray-500"}>
                  {cfg?.icon || <Package size={32} />}
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={mod.installed}
                    onChange={() => toggle(key, !mod.installed)}
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-[#1a56db] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                </label>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{mod.title}</h3>
              <p className="text-xs text-gray-400 mt-1">{cfg?.desc || ""}</p>
              {mod.depends?.length > 0 && (
                <p className="text-xs text-gray-400 mt-1">
                  Depends on: {mod.depends.join(", ")}
                </p>
              )}
              <div className="flex items-center justify-between mt-4">
                <span
                  className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                    mod.installed
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {mod.installed ? "Active" : "Inactive"}
                </span>
                {mod.installed && (
                  <button
                    onClick={() => navigate("/" + key)}
                    className="text-xs font-medium text-[#1a56db] hover:underline"
                  >
                    Open &rarr;
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {entries.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">
            Loading modules...
          </div>
        )}
      </div>
    </div>
  );
}
