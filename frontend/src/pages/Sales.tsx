import { useState, useEffect } from "react";
import { fetchApi, postApi } from "@/lib/api";
import type { Customer, SalesInvoice } from "@/types";

type Tab = "customers" | "invoices" | "payments";

export default function Sales() {
  const [tab, setTab] = useState<Tab>("customers");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<SalesInvoice[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [selectedInvoice, setSelectedInvoice] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [outstanding, setOutstanding] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        if (tab === "customers") {
          const res = await fetchApi<{ message: Customer[] }>(
            "sales.api.sales.get_customers"
          );
          setCustomers(res.message);
        } else if (tab === "invoices") {
          const res = await fetchApi<{ message: SalesInvoice[] }>(
            "sales.api.sales.get_invoices"
          );
          setInvoices(res.message);
        } else if (tab === "payments") {
          const res = await fetchApi<{ message: any[] }>(
            "payments.api.payments.get_payments"
          );
          setPayments(res.message);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tab]);

  const handleCheckOutstanding = async () => {
    if (!selectedInvoice) return;
    try {
      const res = await fetchApi<{ message: any }>(
        "payments.api.payments.get_invoice_outstanding",
        { invoice: selectedInvoice }
      );
      setOutstanding(res.message);
      setPaymentAmount(res.message.outstanding_amount.toString());
    } catch (e) {
      setMessage("Error: " + (e as Error).message);
    }
  };

  const handleReceivePayment = async () => {
    if (!selectedInvoice || !paymentAmount) return;
    try {
      const res = await postApi<{ message: any }>(
        "payments.api.payments.receive_payment_from_invoice",
        { invoice: selectedInvoice, paid_amount: paymentAmount }
      );
      setMessage(`Payment ${res.message.payment_entry} created. Outstanding: ${res.message.outstanding_amount}`);
      setOutstanding(null);
      setSelectedInvoice("");
      setPaymentAmount("");
    } catch (e) {
      setMessage("Error: " + (e as Error).message);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "customers", label: "Customers" },
    { key: "invoices", label: "Invoices" },
    { key: "payments", label: "Receive Payment" },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Sales</h2>

      {message && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-sm">
          {message}
          <button onClick={() => setMessage(null)} className="ml-2 font-bold">&times;</button>
        </div>
      )}

      <div className="flex gap-2 border-b border-gray-200 pb-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              tab === t.key
                ? "bg-[#1a56db]/10 text-[#1a56db] border-b-2 border-[#1a56db]"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : tab === "customers" ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tax ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{c.customer_name}</td>
                  <td className="px-4 py-2">{c.customer_type}</td>
                  <td className="px-4 py-2">{c.tax_id || "-"}</td>
                  <td className="px-4 py-2">{c.email || "-"}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">No customers yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : tab === "invoices" ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">#</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Total</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.map((inv) => (
                <tr key={inv.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-mono text-xs">{inv.name}</td>
                  <td className="px-4 py-2">{inv.customer}</td>
                  <td className="px-4 py-2">{inv.posting_date}</td>
                  <td className="px-4 py-2 text-right">{inv.grand_total?.toFixed(2)}</td>
                  <td className="px-4 py-2 text-center">
                    <span
                      className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                        inv.status === "Submitted" || inv.status === "Paid"
                          ? "bg-green-100 text-green-700"
                          : inv.status === "Draft"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">No invoices yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : tab === "payments" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Receive Payment from Invoice</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Invoice</label>
                <select
                  value={selectedInvoice}
                  onChange={(e) => {
                    setSelectedInvoice(e.target.value);
                    setOutstanding(null);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Select invoice...</option>
                  {invoices
                    .filter((i) => i.docstatus === 1)
                    .map((inv) => (
                      <option key={inv.name} value={inv.name}>
                        {inv.name} - {inv.customer} ({inv.grand_total})
                      </option>
                    ))}
                </select>
              </div>
              <button
                onClick={handleCheckOutstanding}
                disabled={!selectedInvoice}
                className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                Check Outstanding
              </button>

              {outstanding && (
                <>
                  <div className="bg-gray-50 rounded-lg p-3 space-y-1 text-sm">
                    <p>Customer: <strong>{outstanding.customer}</strong></p>
                    <p>Grand Total: <strong>{outstanding.grand_total}</strong></p>
                    <p>Outstanding: <strong className="text-[#1a56db]">{outstanding.outstanding_amount}</strong></p>
                    <p>Status: <strong>{outstanding.status}</strong></p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Amount</label>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      step="0.01"
                    />
                  </div>
                  <button
                    onClick={handleReceivePayment}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                  >
                    Receive Payment
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Payments</h3>
            {payments.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 font-medium text-gray-600">Ref</th>
                    <th className="text-left py-2 font-medium text-gray-600">Party</th>
                    <th className="text-right py-2 font-medium text-gray-600">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {payments.slice(0, 10).map((p) => (
                    <tr key={p.name} className="hover:bg-gray-50">
                      <td className="py-2 font-mono text-xs">{p.name}</td>
                      <td className="py-2">{p.party}</td>
                      <td className="py-2 text-right">{p.paid_amount?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-400 text-center py-4">No payments yet</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
