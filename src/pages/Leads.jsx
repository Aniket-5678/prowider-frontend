
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../services/api";

function Leads() {
  const [leads, setLeads] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [service, setService] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [selectedLead, setSelectedLead] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchServices = async () => {
    try {
      const response = await API.get("/services");
      const result = response.data.data || [];
      setServices(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Services fetch error:", err);
    }
  };

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
      };

      if (search.trim()) params.search = search.trim();
      if (service) params.service = service;
      if (status) params.status = status;

      const response = await API.get("/leads", { params });

      setLeads(response.data.data || []);

      setPagination({
        total: response.data.total || 0,
        totalPages: response.data.totalPages || 1,
      });
    } catch (err) {
      console.error("Leads fetch error:", err);

      setError(
        err.response?.data?.message || "Unable to load leads."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, service, status]);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchLeads]);

  const viewLead = async (id) => {
    try {
      setDetailLoading(true);
      setSelectedLead(null);

      const response = await API.get(`/leads/${id}`);

      setSelectedLead(response.data.data);
    } catch (err) {
      console.error("Lead detail error:", err);
      setError("Unable to load lead details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setService("");
    setStatus("");
    setPage(1);
  };

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const changeService = (value) => {
    setService(value);
    setPage(1);
  };

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-0 min-h-screen min-w-0 pt-16 lg:ml-64 lg:pt-0">
        <Navbar />

        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Leads Management
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage and monitor all customer enquiries.
              </p>
            </div>

            <button
              onClick={fetchLeads}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => changeSearch(e.target.value)}
                  placeholder="Search name, mobile or city..."
                  className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={service}
                onChange={(e) => changeService(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All Services</option>

                {services.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => changeStatus(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All Status</option>
                <option value="allocated">Allocated</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Total Records:{" "}
                <span className="font-semibold text-slate-800">
                  {pagination.total}
                </span>
              </p>

              <button
                onClick={resetFilters}
                className="text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Leads Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Mobile</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Service</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                        Loading leads...
                      </td>
                    </tr>
                  ) : leads.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                        No leads found.
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => (
                      <tr key={lead._id} className="hover:bg-slate-50">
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

                        <td className="px-6 py-4 text-slate-500">
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => viewLead(lead._id)}
                            className="flex items-center gap-2 rounded-lg border border-blue-100 px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
              <p className="text-sm text-slate-500">
                Page {page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  disabled={page >= pagination.totalPages || loading}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Lead Details Modal */}
      {(selectedLead || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-900">
                Lead Details
              </h2>

              <button
                onClick={() => setSelectedLead(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <p className="p-10 text-center text-slate-500">
                Loading details...
              </p>
            ) : selectedLead ? (
              <div className="space-y-6 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Customer Name</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedLead.customerName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Mobile Number</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedLead.mobileNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">City</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedLead.city}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Service</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedLead.service?.name || "N/A"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Description</p>
                  <p className="mt-2 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                    {selectedLead.description}
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 font-semibold text-slate-900">
                    Assigned Providers
                  </h3>

                  <div className="space-y-3">
                    {selectedLead.assignments?.length > 0 ? (
                      selectedLead.assignments.map((assignment) => (
                        <div
                          key={assignment._id}
                          className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                        >
                          <div>
                            <p className="font-medium text-slate-800">
                              {assignment.provider?.name || "Provider"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {assignment.provider?.providerCode}
                            </p>
                          </div>

                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            {assignment.status}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-700">
                        No providers assigned yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default Leads;
