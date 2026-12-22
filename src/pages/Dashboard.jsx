
import { useEffect, useState, useCallback } from "react";
import { RefreshCw , Plus} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";

import API from "../services/api";
import socket from "../services/socket";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
const navigate = useNavigate();
  // Fetch Dashboard Data
  const fetchDashboard = useCallback(async () => {
    try {
      setError("");

      const [statsResponse, leadsResponse] = await Promise.all([
        API.get("/dashboard/stats"),
        API.get("/leads?page=1&limit=5"),
      ]);

      setStats(statsResponse.data.data);
      setLeads(leadsResponse.data.data || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Check your backend server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Load + Socket.IO
  useEffect(() => {
    fetchDashboard();

    socket.connect();

    const handleConnect = () => {
      setSocketConnected(true);
      console.log("Socket.IO connected:", socket.id);
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
      console.log("Socket.IO disconnected");
    };

    const handleDashboardUpdate = () => {
      console.log("New lead event received. Refreshing dashboard...");
      fetchDashboard();
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    socket.on("lead:created", handleDashboardUpdate);
    socket.on("dashboard:refresh", handleDashboardUpdate);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("lead:created", handleDashboardUpdate);
      socket.off("dashboard:refresh", handleDashboardUpdate);

      socket.disconnect();
    };
  }, [fetchDashboard]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-0 min-h-screen min-w-0 lg:ml-64">
        <Navbar />

        <div  className="p-4 sm:p-6 lg:p-8">
          {/* Page Header */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Dashboard Overview
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Monitor your leads, providers and allocations.
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    socketConnected ? "bg-green-500" : "bg-red-500"
                  }`}
                />

                <span className="text-xs text-slate-500">
                  {socketConnected
                    ? "Live updates connected"
                    : "Connecting to live updates..."}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">

              {lastUpdated && (
                <span className="hidden text-xs text-slate-400 sm:block">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
<button
  onClick={() => navigate("/request-service")}
  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
>
  <Plus size={17} />
  Create New Request
</button>
              <button
                onClick={fetchDashboard}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="py-20 text-center text-slate-500">
              Loading dashboard...
            </div>
          ) : stats ? (
            <>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Leads"
                  value={stats.leads?.total}
                  type="leads"
                  description="Total customer enquiries"
                />

                <StatCard
                  title="Allocated Leads"
                  value={stats.leads?.allocated}
                  type="allocated"
                  description="Successfully assigned leads"
                />

                <StatCard
                  title="Pending Leads"
                  value={stats.leads?.pending}
                  type="pending"
                  description="Waiting for provider allocation"
                />

                <StatCard
                  title="Total Providers"
                  value={stats.providers?.total}
                  type="providers"
                  description={`${stats.providers?.active || 0} active providers`}
                />
              </div>

              {/* Provider Quota */}
              <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="mb-5 text-lg font-bold text-slate-900">
                  Provider Monthly Quota
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {stats.providerStats?.map((provider) => {
                    const quota = provider.quota ?? 10;

                    const percentage = quota
                      ? Math.min(
                          (provider.usedQuota / quota) * 100,
                          100
                        )
                      : 0;

                    return (
                      <div
                        key={provider.providerCode}
                        className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                      >
                        <div className="mb-3 flex justify-between">
                          <span className="font-semibold text-slate-800">
                            {provider.providerCode}
                          </span>

                          <span className="text-sm text-slate-500">
                            {provider.usedQuota}/{quota}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full transition-all ${
                              percentage >= 100
                                ? "bg-red-500"
                                : "bg-blue-600"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          {provider.remainingQuota} leads remaining
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Leads */}
              <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 p-6">
                  <h2 className="text-lg font-bold text-slate-900">
                    Recent Leads
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Latest customer enquiries
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-4">Customer</th>
                        <th className="px-6 py-4">Mobile</th>
                        <th className="px-6 py-4">City</th>
                        <th className="px-6 py-4">Service</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {leads.map((lead) => (
                        <tr
                          key={lead._id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-6 py-4 font-medium text-slate-800">
                            {lead.customerName}
                          </td>

                          <td className="px-6 py-4 text-slate-600">
                            {lead.mobileNumber}
                          </td>

                          <td className="px-6 py-4 text-slate-600">
                            {lead.city}
                          </td>

                          <td className="px-6 py-4 text-slate-600">
                            {lead.service?.name || "N/A"}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                lead.allocationStatus === "allocated"
                                  ? "bg-green-100 text-green-700"
                                  : lead.allocationStatus === "pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {lead.allocationStatus}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {leads.length === 0 && (
                        <tr>
                          <td
                            colSpan="5"
                            className="px-6 py-10 text-center text-slate-500"
                          >
                            No leads found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
