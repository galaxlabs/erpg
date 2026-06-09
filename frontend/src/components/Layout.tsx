import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useModuleStore } from "@/stores/modules";
import { useAuthStore } from "@/stores/auth";
import { cn } from "@/lib/api";
import {
  LayoutDashboard,
  Calculator,
  ShoppingCart,
  Wallet,
  Settings,
  LogOut,
  Menu,
  X,
  Package,
  BookOpen,
  PenTool,
  BarChart,
  Users,
  FileText,
  DollarSign,
  Calendar,
  CreditCard,
  Globe,
  MapPin,
  Building2,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  "layout-dashboard": <LayoutDashboard size={18} />,
  "calculator": <Calculator size={18} />,
  "shopping-cart": <ShoppingCart size={18} />,
  "wallet": <Wallet size={18} />,
  "settings": <Settings size={18} />,
  "book-open": <BookOpen size={16} />,
  "pen-tool": <PenTool size={16} />,
  "bar-chart": <BarChart size={16} />,
  "users": <Users size={16} />,
  "file-text": <FileText size={16} />,
  "dollar-sign": <DollarSign size={16} />,
  "calendar": <Calendar size={16} />,
  "credit-card": <CreditCard size={16} />,
  "globe": <Globe size={16} />,
  "package": <Package size={18} />,
  "map-pin": <MapPin size={18} />,
  "building2": <Building2 size={18} />,
};

const topModules = [
  { path: "/", label: "Dashboard", icon: "layout-dashboard", module: null },
  { path: "/workspace", label: "Workspace", icon: "layout-dashboard", module: null },
  { path: "/modules", label: "Module Manager", icon: "package", module: null },
  { path: "/accounting", label: "Accounting", icon: "calculator", module: "accounting" },
  { path: "/accounting/accounts", label: "Chart of Accounts", icon: "book-open", module: "accounting" },
  { path: "/accounting/journal-entries", label: "Journal Entries", icon: "file-text", module: "accounting" },
  { path: "/sales", label: "Sales", icon: "shopping-cart", module: "sales" },
  { path: "/expenses", label: "Expenses", icon: "wallet", module: "expenses" },
  { path: "/companies", label: "Companies", icon: "globe", module: null },
  { path: "/branches", label: "Branches", icon: "map-pin", module: null },
  { path: "/settings", label: "Settings", icon: "settings", module: null },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { modules, load, features, getFeatures } = useModuleStore();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getFeatures();
  }, [getFeatures, modules]);

  const isModuleActive = (module: string | null) => {
    if (!module) return true;
    return modules[module]?.installed ?? false;
  };

  const visibleItems = topModules.filter((item) => isModuleActive(item.module));

  const currentModuleFeatures = Object.entries(features).find(
    ([key]) => location.pathname.startsWith("/" + key)
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform lg:translate-x-0 lg:static lg:inset-auto overflow-y-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-[#1a56db]">ERPGalaxy</h1>
          <button
            className="lg:hidden p-1 rounded hover:bg-gray-100"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="p-4 space-y-1">
          {visibleItems.map((item) => {
            const Icon = iconMap[item.icon];
            const active = item.path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.path);
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex items-center w-full gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                  active
                    ? "bg-[#1a56db]/10 text-[#1a56db]"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                {Icon}
                {item.label}
              </button>
            );
          })}

          {currentModuleFeatures && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {currentModuleFeatures[0]} Features
              </p>
              {Object.entries(currentModuleFeatures[1]).map(([fkey, feat]) => {
                const active = location.pathname === feat.route;
                const FeatIcon = iconMap[feat.icon] || <FileText size={16} />;
                return (
                  <button
                    key={fkey}
                    onClick={() => {
                      navigate(feat.route);
                      setSidebarOpen(false);
                    }}
                    className={cn(
                      "flex items-center w-full gap-3 pl-6 pr-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
                      active
                        ? "bg-[#1a56db]/10 text-[#1a56db]"
                        : "text-gray-500 hover:bg-gray-100"
                    )}
                  >
                    {FeatIcon}
                    {feat.label}
                  </button>
                );
              })}
            </div>
          )}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">{user?.full_name}</span>
            <button
              onClick={logout}
              className="p-1 rounded hover:bg-gray-100 text-gray-400"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center h-16 px-6 bg-white border-b border-gray-200 lg:hidden">
          <button
            className="p-1 rounded hover:bg-gray-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <h1 className="ml-3 text-lg font-semibold text-[#1a56db]">ERPGalaxy</h1>
        </header>
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
