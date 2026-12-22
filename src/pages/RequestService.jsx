
import { useEffect, useState } from "react";
import { CheckCircle, AlertCircle, Send, Package } from "lucide-react";
import API from "../services/api";

function RequestService() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    customerName: "",
    mobileNumber: "",
    city: "",
    service: "",
    description: "",
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await API.get("/services");
        setServices((response.data.data || []).filter((s) => s.isActive));
      } catch (error) {
        setMessage({
          type: "error",
          text: "Unable to load services. Please try again later.",
        });
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!/^[6-9]\d{9}$/.test(form.mobileNumber)) {
      setMessage({
        type: "error",
        text: "Please enter a valid 10-digit Indian mobile number.",
      });
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post("/leads", form);

      setMessage({
        type: response.data.allocation?.success ? "success" : "warning",
        text: response.data.allocation?.success
          ? "Your request has been submitted and providers have been assigned successfully!"
          : "Your request has been submitted, but provider allocation is currently pending. Our team will review it.",
      });

      setForm({
        customerName: "",
        mobileNumber: "",
        city: "",
        service: "",
        description: "",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to submit your request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Package size={28} />
          </div>

          <h1 className="text-3xl font-bold text-slate-800">
            Request a Service
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Share your requirements and get connected with service providers.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {message && (
            <div className={`mb-6 flex gap-3 rounded-lg p-4 text-sm ${
              message.type === "success"
                ? "bg-green-50 text-green-700"
                : message.type === "warning"
                ? "bg-amber-50 text-amber-700"
                : "bg-red-50 text-red-700"
            }`}>
              {message.type === "success" ? (
                <CheckCircle size={20} className="shrink-0" />
              ) : (
                <AlertCircle size={20} className="shrink-0" />
              )}
              <p>{message.text}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Customer Name *
              </label>
              <input
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Mobile Number *
              </label>
              <input
                name="mobileNumber"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobileNumber}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    mobileNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                  }))
                }
                placeholder="10-digit mobile number"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                City *
              </label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Enter your city"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select Service *
              </label>
              <select
                name="service"
                value={form.service}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                required
                disabled={loadingServices}
              >
                <option value="">
                  {loadingServices ? "Loading services..." : "Choose a service"}
                </option>
                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Describe Your Requirement *
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Tell us about the service you need..."
                className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loadingServices || services.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} />
              {submitting ? "Submitting Request..." : "Submit Request"}
            </button>

            <p className="text-center text-xs text-slate-400">
              Your information will be used to process your service request.
            </p>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Prowider – Lead Generation & Automatic Distribution System
        </p>
      </div>
    </div>
  );
}

export default RequestService;
