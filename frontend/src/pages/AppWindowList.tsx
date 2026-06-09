import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchApi } from "@/lib/api";
import { FileText, BarChart, ExternalLink } from "lucide-react";

export default function AppWindowList() {
  const { module } = useParams<{ module: string }>();
  const navigate = useNavigate();
  const [menu, setMenu] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!module) return;
    setLoading(true);
    fetchApi<{ message: any[] }>(
      "erpgalaxy.api.workspace.get_module_menu",
      { module }
    )
      .then((res) => setMenu(res.message || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [module]);

  if (!module) return <div className="text-gray-400">No module specified</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 capitalize">{module}</h2>
        <p className="text-gray-500 mt-1 text-sm">Application Dictionary - Windows &amp; Dashboards</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : menu.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No windows defined for this module</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {menu.map((item: any) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                if (item.type === "window") {
                  navigate(`/${module}/${item.id}`);
                } else {
                  navigate(`/${module}/dashboards/${item.id}`);
                }
              }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  item.type === "window" ? "bg-blue-100" : "bg-purple-100"
                }`}>
                  {item.type === "window" ? (
                    <FileText size={20} className="text-blue-600" />
                  ) : (
                    <BarChart size={20} className="text-purple-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>
                </div>
                <ExternalLink size={14} className="text-gray-300 mt-1" />
              </div>
              <div className="flex gap-2">
                {item.doctype && (
                  <span className="text-[10px] font-mono bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                    {item.doctype}
                  </span>
                )}
                {item.reports?.length > 0 && (
                  <span className="text-[10px] bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded">
                    {item.reports.length} reports
                  </span>
                )}
                {item.widgets && (
                  <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">
                    {item.widgets} widgets
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
