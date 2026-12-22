
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Power,
  X,
  Users,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../services/api";

function Providers() {
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialForm = {
    name: "",
    providerCode: "",
    services: [],
    monthlyQuota: 10,
  };

  const [form, setForm] = useState(initialForm);

  // Fetch Providers
  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/providers");

      setProviders(response.data.data || []);
    } catch (err) {
      console.error("Providers error:", err);
      setError(
        err.response?.data?.message || "Unable to load providers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Services
  const fetchServices = async () => {
    try {
      const response = await API.get("/services");
      setServices(response.data.data || []);
    } catch (err) {
      console.error("Services error:", err);
    }
  };

  useEffect(() => {
    fetchProviders();
    fetchServices();
  }, [fetchProviders]);

  // Search and Filter
  const filteredProviders = providers.filter((provider) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      provider.name?.toLowerCase().includes(searchText) ||
      provider.providerCode?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && provider.isActive) ||
      (statusFilter === "inactive" && !provider.isActive);

    return matchesSearch && matchesStatus;
  });

  const activeCount = providers.filter(
    (provider) => provider.isActive
  ).length;

  const inactiveCount = providers.length - activeCount;

  // Open Create Modal
  const openCreateModal = () => {
    setEditingProvider(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Open Edit Modal
  const openEditModal = (provider) => {
    setEditingProvider(provider);

    setForm({
      name: provider.name,
      providerCode: provider.providerCode,
      services: provider.services.map((service) => service._id),
      monthlyQuota: provider.monthlyQuota,
    });

    setError("");
    setShowModal(true);
  };

  // Form Input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "monthlyQuota" ? Number(value) : value,
    }));
  };

  // Service Selection
  const handleServiceChange = (serviceId) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(serviceId)
        ? prev.services.filter((id) => id !== serviceId)
        : [...prev.services, serviceId],
    }));
  };

  // Create or Update Provider
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!form.name.trim()) {
        setError("Provider name is required.");
        return;
      }

      if (!editingProvider && !form.providerCode.trim()) {
        setError("Provider code is required.");
        return;
      }

      if (form.services.length === 0) {
        setError("Select at least one service.");
        return;
      }

      if (
        !Number.isInteger(form.monthlyQuota) ||
        form.monthlyQuota < 0
      ) {
        setError("Enter a valid monthly quota.");
        return;
      }

      const payload = {
        name: form.name.trim(),
        services: form.services,
        monthlyQuota: form.monthlyQuota,
      };

      if (editingProvider) {
        await API.put(
          `/providers/${editingProvider._id}`,
          payload
        );

        setSuccess("Provider updated successfully.");
      } else {
        await API.post("/providers", {
          ...payload,
          providerCode: form.providerCode.trim().toUpperCase(),
        });

        setSuccess("Provider created successfully.");
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingProvider(null);

      await fetchProviders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save provider."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate / Deactivate Provider
  const toggleStatus = async (provider) => {
    const action = provider.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} ${provider.name}?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/providers/${provider._id}/status`
      );

      setSuccess(response.data.message);
      await fetchProviders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to change provider status."
      );
    }
  };

  // Soft Delete Provider
  const deleteProvider = async (provider) => {
    if (
      !window.confirm(
        `Deactivate ${provider.name}? Historical assignments will be preserved.`
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await API.delete(
        `/providers/${provider._id}`
      );

      setSuccess(response.data.message);
      await fetchProviders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to deactivate provider."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-0 min-h-screen min-w-0 pt-16 lg:ml-64 lg:pt-0">
        <Navbar />

        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div lassName="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Providers Management
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage service providers and their monthly quotas.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={fetchProviders}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>

              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Add Provider
              </button>
            </div>
          </div>

          {/* Messages */}
          {error && !showModal && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Total Providers</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {providers.length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Active Providers</p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {activeCount}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Inactive Providers</p>
              <h2 className="mt-2 text-3xl font-bold text-red-500">
                {inactiveCount}
              </h2>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:p-5">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search provider name or code..."
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Providers</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Provider Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-bold text-slate-900">
                All Providers
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredProviders.length} providers found
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Provider</th>
                    <th className="px-6 py-4">Services</th>
                    <th className="px-6 py-4">Monthly Quota</th>
                    <th className="px-6 py-4">Usage</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                        Loading providers...
                      </td>
                    </tr>
                  ) : filteredProviders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                        No providers found.
                      </td>
                    </tr>
                  ) : (
                    filteredProviders.map((provider) => {
                      const quota = provider.monthlyQuota || 0;
                      const used = provider.monthlyLeadCount || 0;

                      const percentage = quota
                        ? Math.min((used / quota) * 100, 100)
                        : 0;

                      return (
                        <tr
                          key={provider._id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                <Users size={20} />
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {provider.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {provider.providerCode}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex max-w-56 flex-wrap gap-1">
                              {provider.services?.map((item) => (
                                <span
                                  key={item._id}
                                  className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700"
                                >
                                  {item.name}
                                </span>
                              ))}
                            </div>
                          </td>

                          <td className="px-6 py-5 font-medium text-slate-700">
                            {quota} Leads
                          </td>

                          <td className="px-6 py-5">
                            <p className="mb-2 text-xs text-slate-600">
                              {used} / {quota} used
                            </p>

                            <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-blue-600"
                                style={{
                                  width: `${percentage}%`,
                                }}
                              />
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                              {Math.max(quota - used, 0)} remaining
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                provider.isActive
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {provider.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEditModal(provider)}
                                title="Edit Provider"
                                className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => toggleStatus(provider)}
                                title={provider.isActive ? "Deactivate" : "Activate"}
                                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                              >
                                <Power size={16} />
                              </button>

                              {provider.isActive && (
                                <button
                                  onClick={() => deleteProvider(provider)}
                                  title="Deactivate Provider"
                                  className="rounded-lg border border-slate-200 px-2 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                                >
                                  Deactivate
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingProvider ? "Edit Provider" : "Add Provider"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter provider information below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Provider Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter provider name"
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {!editingProvider && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Provider Code
                  </label>

                  <input
                    type="text"
                    name="providerCode"
                    value={form.providerCode}
                    onChange={handleChange}
                    placeholder="Example: P9"
                    required
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm uppercase outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Monthly Quota
                </label>

                <input
                  type="number"
                  name="monthlyQuota"
                  min="0"
                  step="1"
                  value={form.monthlyQuota}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-slate-700">
                  Select Services
                </label>

                <div className="space-y-2 rounded-lg border border-slate-200 p-4">
                  {services.filter((item) => item.isActive).map((item) => (
                    <label
                      key={item._id}
                      className="flex cursor-pointer items-center gap-3 text-sm text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={form.services.includes(item._id)}
                        onChange={() => handleServiceChange(item._id)}
                        className="h-4 w-4 accent-blue-600"
                      />

                      {item.name}
                    </label>
                  ))}

                  {services.filter((item) => item.isActive).length === 0 && (
                    <p className="text-sm text-slate-500">
                      No active services available.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingProvider
                    ? "Update Provider"
                    : "Create Provider"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Providers;
