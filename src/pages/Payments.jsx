
import { useCallback, useEffect, useState } from "react";
import {
  Search, RefreshCw, CreditCard, CheckCircle,
  Clock, XCircle, Eye, X
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../services/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    pending: 0,
    failed: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit: 10 };

      if (search.trim()) params.search = search.trim();
      if (status !== "all") params.status = status;

      const response = await API.get("/payments", { params });

      setPayments(response.data.data || []);
      setTotalPages(response.data.totalPages || 1);

      // Fetch up to 100 records for summary statistics.
      const allResponse = await API.get("/payments", {
        params: { page: 1, limit: 100 },
      });

      const allPayments = allResponse.data.data || [];

      setStats({
        total: allResponse.data.total || 0,
        success: allPayments.filter((p) => p.status === "success").length,
        pending: allPayments.filter((p) => p.status === "pending").length,
        failed: allPayments.filter((p) => p.status === "failed").length,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load payments."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchPayments, 300);
    return () => clearTimeout(timer);
  }, [fetchPayments]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const statusStyle = {
    success: "bg-green-50 text-green-700",
    pending: "bg-amber-50 text-amber-700",
    failed: "bg-red-50 text-red-700",
  };

  const statCards = [
    {
      label: "Total Payments",
      value: stats.total,
      icon: CreditCard,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Successful",
      value: stats.success,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Failed",
      value: stats.failed,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <Sidebar />

      <div className="ml-0 min-w-0 md:ml-64">
        <Navbar />

        <main className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
                Payments Management
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Monitor provider payments and subscriptions.
              </p>
            </div>

            <button
              onClick={fetchPayments}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 sm:text-sm">
                      {item.label}
                    </p>

                    <div className={`rounded-lg p-2 ${item.bg}`}>
                      <Icon size={17} className={item.color} />
                    </div>
                  </div>

                  <p className="mt-2 text-xl font-bold text-slate-800 sm:mt-3 sm:text-2xl">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Payments Section */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* Search and Filter */}
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:p-5">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search provider, payment or order ID..."
                  className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 sm:w-48"
              >
                <option value="all">All Payments</option>
                <option value="success">Successful</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Table */}
            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Loading payments...
              </div>
            ) : payments.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No payments found.
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Provider</th>
                      <th className="px-5 py-4">Payment Reference</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Subscription</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Details</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {payments.map((payment) => (
                      <tr key={payment._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            {payment.provider?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {payment.provider?.providerCode || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-slate-600">
                          {payment.paymentReference}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {formatAmount(payment.amount)}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-700">
                            {payment.subscription?.status || "Not activated"}
                          </p>

                          <p className="text-xs text-slate-500">
                            {payment.subscription?.endDate
                              ? `Expires ${formatDate(payment.subscription.endDate)}`
                              : "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {formatDate(payment.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                              statusStyle[payment.status] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {payment.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => setSelectedPayment(payment)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            title="View payment details"
                          >
                            <Eye size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-center text-sm text-slate-500 sm:text-left">
                Page {page} of {totalPages}
              </p>

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                Payment Details
              </h2>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-4 text-sm sm:p-5">
              <div>
                <p className="text-slate-500">Provider</p>
                <p className="break-words font-semibold text-slate-800">
                  {selectedPayment.provider?.name || "Unknown"} (
                  {selectedPayment.provider?.providerCode || "—"})
                </p>
              </div>

              <div>
                <p className="text-slate-500">Amount</p>
                <p className="text-xl font-bold text-slate-800">
                  {formatAmount(selectedPayment.amount)}
                </p>
              </div>

              {[
                ["Payment Reference", selectedPayment.paymentReference],
                ["Razorpay Order ID", selectedPayment.razorpayOrderId],
                ["Razorpay Payment ID", selectedPayment.razorpayPaymentId],
                ["Payment Date", formatDate(selectedPayment.createdAt)],
                ["Subscription Start", formatDate(selectedPayment.subscription?.startDate)],
                ["Subscription Expiry", formatDate(selectedPayment.subscription?.endDate)],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-slate-500">{label}</p>
                  <p className="break-all font-medium text-slate-800">
                    {value || "—"}
                  </p>
                </div>
              ))}

              <div className="border-t pt-4">
                <p className="text-slate-500">Payment Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                    statusStyle[selectedPayment.status] || "bg-slate-100"
                  }`}
                >
                  {selectedPayment.status}
                </span>
              </div>
            </div>

            <div className="border-t p-4 text-right sm:p-5">
              <button
                onClick={() => setSelectedPayment(null)}
                className="w-full rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 sm:w-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
