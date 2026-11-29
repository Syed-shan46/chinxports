import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LogOut, CheckCircle2, Sparkles, User as UserIcon, Package, Save } from "lucide-react";
import { BASE_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import AuthCard from "../components/common/AuthCard";
import { getSafeImageUrl } from "../utils/imageUtils";

export default function Account() {
  const { user, token, loading, updateUser, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "orders" ? "orders" : "profile";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    businessName: "",
    address: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get("tab") === "orders" ? "orders" : "profile";
    setActiveTab(tabParam);
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
        businessName: user.businessName || "",
        address: user.address || "",
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user || !token) return;
    setLoadingOrders(true);
    fetch(`${BASE_URL}/api/auth/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [user, token]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    setProfileErr("");

    try {
      const res = await fetch(`${BASE_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data?.error || "Failed to update profile");
      }
      updateUser(data.user);
      setProfileMsg("Profile details updated successfully.");
    } catch (err) {
      setProfileErr(err.message || "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <main className="bg-[#FAF8F4] min-h-screen pt-32 pb-20 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-gold/30 border-t-primary-gold rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="bg-[#FAF8F4] min-h-screen pt-28 lg:pt-36 pb-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-md">
          <div className="text-center space-y-3 mb-10">
            <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-primary-gold">
              Partner Access
            </span>
            <h1 className="font-display text-4xl text-deep-black">
              Sign In <span className="italic font-normal">or Join</span>
            </h1>
            <p className="text-xs text-charcoal/60">
              Verify your email with a one-time code or continue with Google to access your account.
            </p>
          </div>
          <AuthCard />
        </div>
      </main>
    );
  }

  const partnerCode = `#CX-${String(user.id || "").slice(-5).toUpperCase()}`;
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : "Active";

  return (
    <main className="bg-[#FAF8F4] min-h-screen pt-28 lg:pt-36 pb-24">
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl space-y-8">
        {/* Profile Header Card */}
        <div className="bg-white border border-black/[0.04] rounded-[32px] p-8 lg:p-10 shadow-xl space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="relative">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name || "User"}
                    className="w-24 h-24 rounded-full object-cover border-2 border-primary-gold/30 shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-off-white border border-black/5 flex items-center justify-center text-3xl font-display text-primary-gold">
                    {(user.name || user.email || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute bottom-0 right-0 w-7 h-7 bg-green-600 text-white rounded-full flex items-center justify-center border-2 border-white">
                  <CheckCircle2 size={14} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-gold/10 text-primary-gold text-[9px] font-bold uppercase tracking-[0.25em]">
                  <Sparkles size={11} />
                  Verified Partner Account
                </div>
                <h1 className="font-display text-3xl lg:text-4xl text-deep-black">
                  {user.name || "Wholesale Partner"}
                </h1>
                <p className="text-sm text-charcoal/60">{user.email}</p>
              </div>
            </div>

            <button
              onClick={logout}
              className="px-5 py-2.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-[10px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-black/5">
            <div className="p-4 rounded-2xl bg-off-white border border-black/[0.03]">
              <p className="text-[9px] font-bold uppercase tracking-widest text-charcoal/40">Partner ID</p>
              <p className="text-sm font-bold text-deep-black mt-1 tracking-wider">{partnerCode}</p>
            </div>
            <div className="p-4 rounded-2xl bg-off-white border border-black/[0.03]">
              <p className="text-[9px] font-bold uppercase tracking-widest text-charcoal/40">Sign-In Method</p>
              <p className="text-sm font-bold text-deep-black mt-1 capitalize">
                {user.authProvider === "google" ? "Google Account" : "Email OTP"}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-off-white border border-black/[0.03]">
              <p className="text-[9px] font-bold uppercase tracking-widest text-charcoal/40">Total Orders</p>
              <p className="text-sm font-bold text-deep-black mt-1">{orders.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-off-white border border-black/[0.03]">
              <p className="text-[9px] font-bold uppercase tracking-widest text-charcoal/40">Member Since</p>
              <p className="text-sm font-bold text-deep-black mt-1">{memberSince}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab("profile");
              setSearchParams({});
            }}
            className={`px-6 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 transition-all ${
              activeTab === "profile"
                ? "bg-black text-white shadow-md"
                : "bg-white text-charcoal/60 border border-black/[0.06] hover:text-black"
            }`}
          >
            <UserIcon size={14} />
            Profile Details
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("orders");
              setSearchParams({ tab: "orders" });
            }}
            className={`px-6 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 transition-all ${
              activeTab === "orders"
                ? "bg-black text-white shadow-md"
                : "bg-white text-charcoal/60 border border-black/[0.06] hover:text-black"
            }`}
          >
            <Package size={14} />
            Order History ({orders.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "profile" ? (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-black/[0.04] rounded-[32px] p-8 lg:p-10 shadow-xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-black/5 pb-4">
              <div>
                <h2 className="font-display text-2xl text-deep-black">Account & Business Details</h2>
                <p className="text-xs text-charcoal/50 mt-0.5">Used to prefill checkout and shipping manifests.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-black focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Email (Verified)</label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-gray-500 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-black focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Business / Store Name</label>
                <input
                  type="text"
                  value={profileForm.businessName}
                  onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })}
                  placeholder="Your store or company name"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-black focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Shipping Address</label>
              <textarea
                rows={3}
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                placeholder="Street, City, State, PIN / Postal Code"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-black focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
              />
            </div>

            {profileMsg && (
              <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium">
                {profileMsg}
              </div>
            )}
            {profileErr && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {profileErr}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-8 py-4 rounded-full bg-black text-white text-[11px] font-bold uppercase tracking-[0.25em] hover:bg-primary-gold transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={15} />
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>

              <div className="flex items-center gap-3">
                <Link
                  to="/store"
                  className="px-6 py-3.5 rounded-full border border-black/15 text-black text-[10px] font-bold uppercase tracking-[0.2em] hover:border-black transition-all"
                >
                  Browse Store
                </Link>
                <Link
                  to="/cart"
                  className="px-6 py-3.5 rounded-full border border-black/15 text-black text-[10px] font-bold uppercase tracking-[0.2em] hover:border-black transition-all"
                >
                  View Cart
                </Link>
              </div>
            </div>
          </form>
        ) : (
          <div className="bg-white border border-black/[0.04] rounded-[32px] p-8 lg:p-10 shadow-xl space-y-6">
            <div className="border-b border-black/5 pb-4">
              <h2 className="font-display text-2xl text-deep-black">Your Orders</h2>
              <p className="text-xs text-charcoal/50 mt-0.5">Verified payments and wholesale order history.</p>
            </div>

            {loadingOrders ? (
              <div className="py-12 flex justify-center">
                <div className="w-7 h-7 border-2 border-primary-gold/30 border-t-primary-gold rounded-full animate-spin" />
              </div>
            ) : orders.length === 0 ? (
              <div className="py-12 text-center space-y-4">
                <p className="text-sm text-charcoal/60">You haven&apos;t placed any verified orders yet.</p>
                <Link
                  to="/store"
                  className="inline-block px-7 py-3.5 rounded-full bg-black text-white text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-primary-gold transition-all"
                >
                  Explore Collections
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order._id} className="border border-black/[0.06] rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 pb-3">
                      <div>
                        <p className="text-xs font-bold text-deep-black">
                          Order #{String(order._id).slice(-6).toUpperCase()}
                        </p>
                        <p className="text-[11px] text-charcoal/50">
                          {new Date(order.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 border border-green-100 text-[10px] font-bold uppercase tracking-widest">
                          {order.paymentChannel ? order.paymentChannel.toUpperCase() : "PAID"}
                        </span>
                        <span className="font-display text-xl font-semibold text-deep-black">
                          ₹{Number(order.totalAmount || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {(order.items || []).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs">
                          <img
                            src={getSafeImageUrl(item.imageUrl)}
                            alt={item.productName || "Item"}
                            className="w-10 h-10 rounded-lg object-cover bg-gray-50 border border-black/5"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-deep-black truncate">{item.productName || "Item"}</p>
                            <p className="text-[11px] text-charcoal/50">
                              {item.quantity} × ₹{Number(item.price || 0).toLocaleString()}
                            </p>
                          </div>
                          <p className="font-bold text-deep-black">
                            ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>

                    {order.razorpayPaymentId && (
                      <p className="text-[11px] text-charcoal/45 pt-2 border-t border-black/5 font-mono">
                        Payment Ref: {order.razorpayPaymentId}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
