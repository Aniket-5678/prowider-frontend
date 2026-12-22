
import { useEffect, useState, useCallback } from "react";
import {
  Plus, Search, Pencil, Trash2, RefreshCw,
  X, Layers, CheckCircle, XCircle
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../services/api";

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const emptyForm = {
    name: "",
    code: "",
    description: "",
    isActive: true,
  };

  const [form, setForm] = useState(emptyForm);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const response = await API.get("/services");
      setServices(response.data.data || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingId(service._id);
    setForm({
      name: service.name || "",
      code: service.code || "",
      description: service.description || "",
      isActive: service.isActive,
    });
    setError("");
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.code.trim()) {
      setError("Service name and code are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await API.put(`/services/${editingId}`, form);
        setSuccess("Service updated successfully.");
      } else {
        await API.post("/services", form);
        setSuccess("Service created successfully.");
      }

      setModalOpen(false);
      setForm(emptyForm);
      await fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (service) => {
    try {
      await API.put(`/services/${service._id}`, {
        ...service,
        isActive: !service.isActive,
      });

      setSuccess(
        `Service ${service.isActive ? "deactivated" : "activated"} successfully.`
      );
      await fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update service.");
    }
  };

  const handleDelete = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${service.name}"? This may affect linked providers and historical leads.`
    );

    if (!confirmed) return;

    try {
      await API.delete(`/services/${service._id}`);
      setSuccess("Service deleted successfully.");
      await fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete service.");
    }
  };

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(search.toLowerCase()) ||
      service.code.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && service.isActive) ||
      (statusFilter === "inactive" && !service.isActive);

    return matchesSearch && matchesStatus;
  });

  const activeCount = services.filter((s) => s.isActive).length;
  const inactiveCount = services.length - activeCount;

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <div className="ml-0 min-w-0 pt-16 lg:ml-64 lg:pt-0">
        <Navbar />

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-7 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Services Management
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage services available for customer enquiries.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} /> Add Service
            </button>
          </div>

          {success && (
            <div className="mb-4 flex items-center justify-between rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
              <button onClick={() => setSuccess("")}><X size={16} /></button>
            </div>
          )}

          {error && !modalOpen && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 sm:gap-4">
            {[
              { label: "Total Services", value: services.length, icon: Layers },
              { label: "Active Services", value: activeCount, icon: CheckCircle },
              { label: "Inactive Services", value: inactiveCount, icon: XCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <Icon size={20} className="text-blue-600" />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-slate-800">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search service name or code..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none"
              >
                <option value="all">All Services</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                onClick={fetchServices}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw size={16} /> Refresh
              </button>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-500">Loading services...</div>
            ) : filteredServices.length === 0 ? (
              <div className="p-12 text-center text-slate-500">No services found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Service</th>
                      <th className="px-5 py-4">Code</th>
                      <th className="px-5 py-4">Description</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredServices.map((service) => (
                      <tr key={service._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {service.name}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-md bg-blue-50 px-2 py-1 font-mono text-xs text-blue-700">
                            {service.code}
                          </span>
                        </td>
                        <td className="max-w-xs px-5 py-4 text-slate-500">
                          {service.description || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                            service.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}>
                            {service.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(service)}
                              title="Edit"
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(service)}
                              title={service.isActive ? "Deactivate" : "Activate"}
                              className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                            >
                              {service.isActive ? <XCircle size={16} /> : <CheckCircle size={16} />}
                            </button>
                            <button
                              onClick={() => handleDelete(service)}
                              title="Delete permanently"
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? "Edit Service" : "Add New Service"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-slate-800">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Service Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Packers and Movers"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Service Code *</label>
                <input
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="e.g. S1"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm uppercase outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe this service..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {editingId && (
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={handleChange}
                  />
                  Service is active
                </label>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border px-4 py-2 text-sm text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Services;
