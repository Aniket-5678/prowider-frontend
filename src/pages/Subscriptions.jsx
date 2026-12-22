
import { useEffect, useState } from "react";
import { CheckCircle, CreditCard, RefreshCw, ShieldCheck } from "lucide-react";
import API from "../services/api";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Subscriptions() {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState(null);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await API.get("/providers");

      const providerList = response.data.data || [];
      setProviders(providerList);

      if (providerList.length > 0) {
        setSelectedProvider((current) => current || providerList[0]._id);
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Unable to load providers.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const currentProvider = providers.find(
    (provider) => provider._id === selectedProvider
  );

  const handlePayment = async () => {
    if (!selectedProvider) {
      setMessage({
        type: "error",
        text: "Please select a provider.",
      });
      return;
    }

    try {
      setPaying(true);
      setMessage(null);

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Razorpay Checkout could not be loaded.");
      }

      // Create payment order
      const orderResponse = await API.post("/payments/create-order", {
        providerId: selectedProvider,
      });

      const order = orderResponse.data.data;

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Prowider",
        description: "Monthly Provider Subscription",
        order_id: order.orderId,

        prefill: {
          name: currentProvider?.name || "",
        },

        theme: {
          color: "#2563eb",
        },

        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await API.post("/payments/verify", {
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            if (verifyResponse.data.success) {
              setMessage({
                type: "success",
                text: "Payment successful! Your subscription has been activated for 30 days.",
              });

              await fetchProviders();
            }
          } catch (error) {
            setMessage({
              type: "error",
              text:
                error.response?.data?.message ||
                "Payment verification failed. Please contact support before trying again.",
            });
          } finally {
            setPaying(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setMessage({
          type: "error",
          text:
            response.error?.description ||
            "Payment failed. Please try again.",
        });
        setPaying(false);
      });

      razorpay.open();
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to start payment.",
      });
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-slate-800">
              Provider Subscriptions
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage provider subscriptions and monthly payments.
            </p>
          </div>

          {message && (
            <div
              className={`mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                message.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle size={20} />
              ) : (
                <CreditCard size={20} />
              )}
              <p>{message.text}</p>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Subscription Plan */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Monthly Plan
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-800">
                    Provider Subscription
                  </h2>
                </div>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <CreditCard size={25} />
                </div>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-slate-900">
                  ₹499
                </span>
                <span className="ml-2 text-sm text-slate-500">
                  / 30 days
                </span>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <CheckCircle size={18} className="text-green-500" />
                  30 days subscription validity
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <CheckCircle size={18} className="text-green-500" />
                  Eligible for automatic lead allocation
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <CheckCircle size={18} className="text-green-500" />
                  Provider monthly quota applies
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                <ShieldCheck size={17} />
                Secure payment powered by Razorpay.
              </div>
            </div>

            {/* Provider Payment */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800">
                Subscribe Now
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select a provider to continue with payment.
              </p>

              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select Provider
                </label>

                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  disabled={loading || paying}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Choose Provider</option>

                  {providers.map((provider) => (
                    <option key={provider._id} value={provider._id}>
                      {provider.providerCode} - {provider.name}
                    </option>
                  ))}
                </select>
              </div>

              {currentProvider && (
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Selected Provider
                  </p>

                  <p className="mt-2 font-semibold text-slate-800">
                    {currentProvider.name}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Provider Code: {currentProvider.providerCode}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      Subscription Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        currentProvider.subscriptionStatus === "active"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {currentProvider.subscriptionStatus || "Pending"}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handlePayment}
                disabled={loading || paying || !selectedProvider}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paying ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard size={18} />
                    Subscribe & Pay ₹499
                  </>
                )}
              </button>

              {loading && (
                <p className="mt-3 text-center text-sm text-slate-500">
                  Loading providers...
                </p>
              )}

              {!loading && providers.length === 0 && (
                <p className="mt-3 text-center text-sm text-red-500">
                  No providers found.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Subscriptions;
