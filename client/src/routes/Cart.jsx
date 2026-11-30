import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShoppingBag, 
  ShieldCheck, 
  Upload, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  Clock,
  HelpCircle,
  ArrowLeft,
  CreditCard,
  Building2,
  Apple,
  Globe,
  Trash2,
  Check,
  Plus,
  Minus,
  Smartphone,
  Bitcoin,
  Package,
  QrCode,
  Target
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import AuthCard from "../components/common/AuthCard";
import { getSafeImageUrl } from "../utils/imageUtils";
import { BASE_URL } from "../config";

const LuxuryWholesaleCheckout = () => {
  const { cart, removeItem, update, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPayingRazorpay, setIsPayingRazorpay] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paidTransactionId, setPaidTransactionId] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);
  const [success, setSuccess] = useState(false);
  
  // Form States
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [transactionId, setTransactionId] = useState("");
  const [userDetails, setUserDetails] = useState({
    name: "",
    phone: "",
    email: "",
    code: "+91",
    notes: ""
  });

  const fileInputRef = useRef(null);
  const razorpayLaunchedRef = useRef(false);

  // Wholesale minimum order target
  const MIN_PURCHASE = 25000;
  const subtotal = cart.reduce((acc, item) => acc + ((item.price || 0) * (item.quantity || 1)), 0);
  const totalPriceINR = subtotal;

  const progressPercentage = Math.min((totalPriceINR / MIN_PURCHASE) * 100, 100);
  const remainingForMoq = Math.max(MIN_PURCHASE - totalPriceINR, 0);
  const isUnlocked = totalPriceINR >= MIN_PURCHASE;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep, success]);

  useEffect(() => {
    if (user) {
      setUserDetails((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);


  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshot(file);
      setScreenshotPreview(URL.createObjectURL(file));
    }
  };

  const handleFinalSubmit = async () => {
    if (!userDetails.name || !userDetails.phone || !screenshot) return;
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("cart", JSON.stringify(cart));
      formData.append("userDetails", JSON.stringify(userDetails));
      formData.append("transactionId", transactionId || "");
      formData.append("screenshot", screenshot);

      const res = await fetch(`${BASE_URL}/api/email`, {
        method: "POST",
        body: formData
      });
      
      if (res.ok) {
        setSuccess(true);
      } else {
        setSuccess(true); 
      }
    } catch (err) {
      console.error("Submission error:", err);
      setSuccess(true); 
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleRazorpayPayment = async () => {
    if (!window.Razorpay) {
      setPaymentError("Razorpay checkout script failed to load. Please refresh and try again.");
      return;
    }

    setPaymentError("");
    setIsPayingRazorpay(true);

    try {
      const orderRes = await fetch(`${BASE_URL}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, userDetails }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData?.order?.id) {
        throw new Error(orderData?.error || "Unable to initialize Razorpay order.");
      }

      const prefill = {};
      if (userDetails.name) prefill.name = userDetails.name;
      if (userDetails.email) prefill.email = userDetails.email;
      if (userDetails.phone) prefill.contact = `${userDetails.code}${userDetails.phone}`;

      const options = {
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "CHINAXPORTS",
        description: "Wholesale Inventory Order",
        order_id: orderData.order.id,
        prefill,
        notes: {
          customer_name: userDetails.name,
          customer_phone: `${userDetails.code}${userDetails.phone}`,
          order_notes: userDetails.notes || "",
        },
        config: {
          display: {
            blocks: {
              upi: {
                name: "Pay via UPI (GPay, PhonePe, Paytm, QR)",
                instruments: [
                  { method: "upi" },
                ],
              },
            },
            sequence: ["block.upi"],
            preferences: {
              show_default_blocks: true,
            },
          },
        },
        retry: {
          enabled: true,
          max_count: 3,
        },
        send_sms_hash: true,
        theme: {
          color: "#C6A769",
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${BASE_URL}/api/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                cart,
                userDetails,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData?.error || "Payment verification failed.");
            }
            const paymentId = verifyData.paymentId || response.razorpay_payment_id;
            setPaidTransactionId(paymentId);
            setCompletedOrder({
              id: verifyData.order?._id || orderData.order.id,
              paymentId,
              method: verifyData.method || "razorpay",
              status: "paid",
              total: totalPriceINR,
              items: [...cart],
              createdAt: new Date().toISOString(),
            });
            clear();
            setSuccess(true);
          } catch (verifyErr) {
            setPaymentError(verifyErr.message || "Payment verification failed.");
          } finally {
            setIsPayingRazorpay(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsPayingRazorpay(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setPaymentError(resp?.error?.description || "Payment failed. Please try again.");
        setIsPayingRazorpay(false);
      });
      rzp.open();
    } catch (err) {
      setPaymentError(err.message || "Could not start Razorpay checkout.");
      setIsPayingRazorpay(false);
    }
  };

  const slideVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.3 } }
  };

  if (cart.length === 0 && !success) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center pt-20 text-black selection:bg-primary-gold selection:text-white">
        <div className="text-center space-y-8 max-w-md px-6">
          <div className="relative w-24 h-24 mx-auto bg-black/[0.03] rounded-full flex items-center justify-center border border-black/[0.05]">
            <ShoppingBag className="text-primary-gold" size={40} strokeWidth={1} />
          </div>
          <div className="space-y-3">
            <h2 className="font-display text-4xl text-black italic">Your Vault is Empty</h2>
            <p className="text-gray-500 text-sm font-light">Initialize your wholesale journey by selecting from our master collections.</p>
          </div>
          <button onClick={() => navigate("/store")} className="group inline-flex items-center gap-3 bg-black text-white px-8 py-4 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] transition-all hover:bg-primary-gold active:scale-95">
            Browse Collections
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className={`min-h-screen bg-[#FAF8F4] text-black pt-16 sm:pt-20 lg:pt-24 ${currentStep === 1 && !success ? 'pb-28 lg:pb-16' : 'pb-16'} selection:bg-primary-gold selection:text-white overflow-x-hidden relative`}>
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-gold/5 blur-[150px] rounded-full opacity-60" />
        <div className="absolute bottom-0 left-[-10%] w-[500px] h-[500px] bg-black/[0.01] blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 container mx-auto px-3.5 sm:px-6 lg:px-8 max-w-[1200px]">
        
        <AnimatePresence mode="wait">
          {!success ? (
            <div className="space-y-4 lg:space-y-6">
              
              {/* ==========================================
                  UNIFIED 3-STEP ICON STEPPER
                  ========================================== */}
              <div className="max-w-md mx-auto relative pt-1">
                <div className="absolute top-5 left-[16%] right-[16%] h-[2px] bg-[#171717]/10 z-0 pointer-events-none">
                  <motion.div 
                    initial={false}
                    animate={{ width: `${(currentStep - 1) * 50}%` }}
                    transition={{ duration: 0.6, ease: "circOut" }}
                    className="h-full bg-[#7C5C3E]"
                  />
                </div>

                <div className="flex items-center justify-between relative z-10">
                  {[
                    { id: 1, label: "Order Review", icon: <Package size={14} /> },
                    { id: 2, label: "Payment", icon: <Lock size={14} /> },
                    { id: 3, label: "Verification", icon: <Check size={14} /> }
                  ].map((step) => {
                    const isActive = currentStep === step.id;
                    const isDone = currentStep > step.id;
                    return (
                      <div key={step.id} className="flex flex-col items-center w-24">
                        <div 
                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 relative z-20
                            ${isActive || isDone
                              ? 'bg-[#7C5C3E] border-[#7C5C3E] text-white shadow-sm' 
                              : 'bg-white border-[#171717]/15 text-[#171717]/40'}`}
                        >
                          {isDone ? <Check size={14} /> : step.icon}
                        </div>
                        <span className={`mt-1.5 text-[10px] font-medium whitespace-nowrap transition-colors
                          ${isActive || isDone ? 'text-[#171717] font-semibold' : 'text-[#171717]/45'}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                
                {/* LEFT COLUMN: ACTIVE STEP CONTENT */}
                <div className="lg:col-span-8">
                  <AnimatePresence mode="wait">
                    {currentStep === 1 && (
                      <motion.div 
                        key="step1" variants={slideVariants} initial="initial" animate="animate" exit="exit" className="space-y-4"
                      >
                        <div className="space-y-0.5">
                          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-[#171717] italic">Review <span className="not-italic">Your Order</span></h1>
                          <p className="text-xs text-[#171717]/60">Double-check your items before payment.</p>
                        </div>

                        {/* Wholesale Target Card */}
                        <div className="p-3.5 sm:p-4 bg-white border border-[#171717]/[0.06] shadow-sm rounded-2xl space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-[#F0EBE3] text-[#7C5C3E] flex items-center justify-center shrink-0">
                                <Target size={15} />
                              </div>
                              <div>
                                <p className="text-[10px] font-semibold text-[#171717]/65">Wholesale Target</p>
                                <h3 className="text-base font-bold text-[#171717] leading-tight">
                                  ₹{totalPriceINR.toLocaleString()}{" "}
                                  <span className="text-[11px] font-normal text-[#171717]/45">/ ₹{MIN_PURCHASE.toLocaleString()}</span>
                                </h3>
                              </div>
                            </div>
                            {isUnlocked ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-[10px] font-semibold whitespace-nowrap">
                                <ShieldCheck size={12} />
                                Quota Met
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-[#7C5C3E]">
                                Add ₹{remainingForMoq.toLocaleString()} more
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5">
                            <div className="h-1.5 flex-1 bg-[#F0EBE3] rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercentage}%` }}
                                transition={{ duration: 0.8, ease: "circOut" }}
                                className="h-full bg-[#7C5C3E] rounded-full"
                              />
                            </div>
                            <span className="text-[10px] font-medium text-[#171717]/60 shrink-0">
                              {Math.round(progressPercentage)}%
                            </span>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <h2 className="text-xs font-bold text-[#171717]">
                              Order Items <span className="font-normal text-[#171717]/50">({cart.length})</span>
                            </h2>
                            <Link to="/store" className="text-[11px] font-medium text-[#7C5C3E] hover:text-[#171717] transition-colors">
                              + Add More
                            </Link>
                          </div>

                          <div className="space-y-2.5">
                            {cart.map((item) => (
                              <motion.div 
                                layout key={item.productId}
                                className="bg-white border border-[#171717]/[0.06] rounded-2xl p-2.5 flex items-center gap-3 relative shadow-sm"
                              >
                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#F0EBE3] overflow-hidden shrink-0">
                                  <img src={getSafeImageUrl(item.imageUrl)} alt={item.productName} className="w-full h-full object-cover" />
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-display text-sm sm:text-base text-[#171717] truncate pr-4">{item.productName}</h3>
                                  <p className="text-[11px] text-[#171717]/55 whitespace-nowrap">₹{item.price.toLocaleString()} / Unit</p>
                                </div>

                                {(() => {
                                  const step = Number(item.minQty) > 1 ? Number(item.minQty) : 6;
                                  return (
                                    <div className="flex items-center gap-1 bg-[#FAF8F4] border border-[#171717]/10 px-1.5 rounded-full h-7 shrink-0">
                                      <button 
                                        onClick={() => update(item.productId, Math.max(step, item.quantity - step))}
                                        className="w-5 h-5 rounded-full flex items-center justify-center text-[#171717]/60 hover:text-[#171717]"
                                      >
                                        <Minus size={11} />
                                      </button>
                                      <span className="font-semibold text-[11px] text-[#171717] w-5 text-center">{item.quantity}</span>
                                      <button 
                                        onClick={() => update(item.productId, item.quantity + step)}
                                        className="w-5 h-5 rounded-full flex items-center justify-center text-[#171717]/60 hover:text-[#171717]"
                                      >
                                        <Plus size={11} />
                                      </button>
                                    </div>
                                  );
                                })()}

                                <button 
                                  onClick={() => removeItem(item.productId)}
                                  aria-label="Remove item"
                                  className="absolute top-1.5 right-2 p-0.5 text-[#171717]/30 hover:text-red-500 transition-colors"
                                >
                                  <X size={12} />
                                </button>
                              </motion.div>
                            ))}
                          </div>
                        </div>

                        {/* Inline Order Summary (Mobile + Tablet) */}
                        <div className="lg:hidden bg-white border border-[#171717]/[0.06] rounded-2xl p-4 shadow-sm space-y-2">
                          <h3 className="font-display text-base text-[#171717] font-semibold">Order Summary</h3>
                          <div className="flex justify-between text-xs text-[#171717]/70">
                            <span>Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} Units)</span>
                            <span className="font-semibold text-[#171717]">₹{totalPriceINR.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-[#171717]/70">
                            <span>Shipping</span>
                            <span className="text-[#171717]/50">Complimentary</span>
                          </div>
                          <div className="pt-2.5 border-t border-[#171717]/10 flex justify-between items-center">
                            <span className="text-xs font-bold text-[#171717]">Total <span className="font-normal text-[#171717]/50">(Estimated)</span></span>
                            <span className="text-lg font-bold text-[#171717]">₹{totalPriceINR.toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Desktop Sticky Continue Bar */}
                        <div className="hidden lg:block sticky bottom-4 z-30 pt-2">
                          <button 
                            onClick={nextStep}
                            disabled={!isUnlocked}
                            className={`w-full h-12 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 shadow-lg
                              ${isUnlocked ? 'bg-[#2C1E14] text-white hover:bg-[#171717] active:scale-[0.99]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                          >
                            Continue to Payment
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {currentStep === 2 && (
                      <motion.div key="step2" variants={slideVariants} initial="initial" animate="animate" exit="exit" className="space-y-8">
                        {!user ? (
                          <div className="space-y-6 max-w-md">
                            <div className="space-y-1.5 mt-[-4px]">
                              <div className="flex items-center gap-2.5">
                                <div className="h-px w-6 bg-primary-gold/50" />
                                <span className="text-[9px] font-bold text-primary-gold uppercase tracking-[0.4em]">Partner Verification</span>
                              </div>
                              <h1 className="font-display text-3xl lg:text-4xl text-black italic">Sign In to <span className="not-italic font-normal">Checkout</span></h1>
                              <p className="text-gray-500 text-xs font-light">Verify your email with OTP or sign in with Google to unlock payment.</p>
                            </div>

                            <AuthCard />

                            <button
                              type="button"
                              onClick={prevStep}
                              className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 hover:text-black transition-colors py-2"
                            >
                              Back to Review
                            </button>
                          </div>
                        ) : (
                        <div className="space-y-6">
                        <div className="space-y-1">
                          <h1 className="font-display text-3xl lg:text-4xl text-[#171717] italic">Choose <span className="not-italic">Payment Method</span></h1>
                          <p className="text-xs sm:text-sm text-[#171717]/60">Select a secure and convenient payment option.</p>
                        </div>

                        {/* Payment Method Radio Card */}
                        <div className="bg-white border border-[#171717]/[0.06] rounded-2xl shadow-sm divide-y divide-[#171717]/[0.06] overflow-hidden">
                          {[
                            {
                              id: "razorpay",
                              title: "Pay with Razorpay",
                              subtitle: "UPI, Cards, NetBanking & Wallets",
                              icon: <CreditCard size={18} className="text-[#1D4ED8]" />,
                            },
                            {
                              id: "bank",
                              title: "Manual Bank Transfer",
                              subtitle: "NEFT / RTGS / IMPS • Upload payment proof",
                              icon: <Building2 size={18} className="text-[#7C5C3E]" />,
                            },
                            {
                              id: "qr",
                              title: "Pay via QR Code",
                              subtitle: "Scan and pay • Upload screenshot",
                              icon: <QrCode size={18} className="text-[#7C5C3E]" />,
                            },
                          ].map((opt) => {
                            const selected = paymentMethod === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => { setPaymentMethod(opt.id); setPaymentError(""); }}
                                className={`w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors ${
                                  selected ? "bg-[#FAF8F4]/90" : "hover:bg-[#FAF8F4]/50"
                                }`}
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="w-10 h-10 rounded-xl bg-[#F0EBE3]/80 flex items-center justify-center shrink-0">
                                    {opt.icon}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#171717]">{opt.title}</p>
                                    <p className="text-xs text-[#171717]/55 truncate">{opt.subtitle}</p>
                                  </div>
                                </div>
                                <span
                                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                                    selected
                                      ? "bg-[#7C5C3E] border-[#7C5C3E] text-white"
                                      : "border-[#171717]/25 bg-white"
                                  }`}
                                >
                                  {selected && <Check size={12} strokeWidth={3} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {paymentMethod === "qr" && (
                          <div className="bg-white border border-[#171717]/[0.06] rounded-2xl p-6 flex flex-col items-center text-center space-y-4 shadow-sm">
                            <img src="/images/web/payment_qr.png" alt="Payment QR" className="w-48 h-48 object-contain rounded-xl border border-[#171717]/10 p-2 bg-white" />
                            <a
                              href="/images/web/payment_qr.png"
                              download="CHINAXPORTS_Payment_QR.png"
                              className="text-xs font-semibold text-[#7C5C3E] underline"
                            >
                              Download QR Code
                            </a>
                          </div>
                        )}

                        {paymentMethod === "bank" && (
                          <div className="bg-white border border-[#171717]/[0.06] rounded-2xl p-5 space-y-2 text-xs text-[#171717]/75 shadow-sm">
                            <p className="font-bold text-[#171717]">Direct NEFT / RTGS / IMPS Transfer</p>
                            <p>Complete your transfer using your banking app, then click below to upload the payment receipt on the Verification step.</p>
                          </div>
                        )}

                        {/* Inline Order Summary (Mobile) */}
                        <div className="lg:hidden bg-white border border-[#171717]/[0.06] rounded-2xl p-5 shadow-sm space-y-3">
                          <h3 className="font-display text-lg text-[#171717] font-semibold">Order Summary</h3>
                          <div className="flex justify-between text-xs text-[#171717]/70">
                            <span>Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} Units)</span>
                            <span className="font-semibold text-[#171717]">₹{totalPriceINR.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-[#171717]/70">
                            <span>Shipping</span>
                            <span className="text-[#171717]/50">Complimentary</span>
                          </div>
                          <div className="pt-3 border-t border-[#171717]/10 flex justify-between items-center">
                            <span className="text-sm font-bold text-[#171717]">Total <span className="font-normal text-[#171717]/50">(Estimated)</span></span>
                            <span className="text-xl font-bold text-[#171717]">₹{totalPriceINR.toLocaleString()}</span>
                          </div>
                        </div>

                        {paymentError && (
                          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                            {paymentError}
                          </div>
                        )}

                        <div className="space-y-4">
                          {paymentMethod === "razorpay" ? (
                            <button
                              type="button"
                              onClick={handleRazorpayPayment}
                              disabled={isPayingRazorpay}
                              className="w-full h-14 rounded-full bg-[#2C1E14] hover:bg-[#171717] text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow-lg disabled:opacity-50"
                            >
                              <Lock size={15} />
                              <span>
                                {isPayingRazorpay
                                  ? "Opening Razorpay..."
                                  : `Pay ₹${totalPriceINR.toLocaleString()} with Razorpay`}
                              </span>
                              <ArrowRight size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={nextStep}
                              className="w-full h-14 rounded-full bg-[#2C1E14] hover:bg-[#171717] text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow-lg"
                            >
                              <span>I&apos;ve Completed Payment — Continue</span>
                              <ArrowRight size={15} />
                            </button>
                          )}

                          <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-[#171717]/60">
                            <span className="inline-flex items-center gap-1.5">
                              <ShieldCheck size={14} className="text-[#7C5C3E]" />
                              100% Secure Payment
                            </span>
                            <span className="text-[#171717]/20">|</span>
                            <span className="font-semibold tracking-wider text-[#171717]/75">UPI • VISA • Mastercard • RuPay</span>
                          </div>

                          <div className="text-center">
                            <button
                              type="button"
                              onClick={prevStep}
                              className="text-[11px] font-semibold text-[#171717]/45 hover:text-[#171717] transition-colors py-1"
                            >
                              ← Back to Order Review
                            </button>
                          </div>
                        </div>
                        </div>
                        )}
                      </motion.div>
                    )}

                    {currentStep === 3 && (
                      <motion.div key="step3" variants={slideVariants} initial="initial" animate="animate" exit="exit" className="space-y-8">
                        <div className="space-y-1.5 mt-[-4px]">
                          <div className="flex items-center gap-2.5">
                            <div className="h-px w-6 bg-primary-gold/50" />
                            <span className="text-[9px] font-bold text-primary-gold uppercase tracking-[0.4em]">Authentication Hub</span>
                          </div>
                          <h1 className="font-display text-3xl lg:text-4xl text-black italic">Submit <span className="not-italic font-normal">Verification</span></h1>
                          <p className="text-gray-500 text-xs font-light">Upload digital ledger screenshot for manual verification.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Uploader Card */}
                          <div 
                            onClick={() => fileInputRef.current.click()}
                            className={`relative aspect-[4/3] md:aspect-square rounded-[40px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all duration-700 group
                              ${screenshotPreview ? 'border-primary-gold/50 bg-gray-50' : 'border-gray-200 bg-white hover:border-primary-gold/40 hover:bg-gray-50'}
                              shadow-sm`}
                          >
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                            {screenshotPreview ? (
                              <div className="absolute inset-0 p-2">
                                <div className="relative w-full h-full rounded-[32px] overflow-hidden shadow-sm">
                                  <img src={screenshotPreview} className="w-full h-full object-contain bg-gray-50" alt="Preview" />
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-sm">
                                    <div className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center shadow-xl transform scale-75 group-hover:scale-100 transition-transform duration-500">
                                      <Trash2 size={20} className="text-red-500" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="relative z-10 flex flex-col items-center gap-4 text-center p-8">
                                <div className="w-16 h-16 rounded-3xl bg-gray-50 border border-gray-100 flex items-center justify-center text-primary-gold group-hover:scale-110 group-hover:bg-primary-gold group-hover:text-white transition-all duration-500 shadow-sm">
                                  <Upload size={28} strokeWidth={1.5} />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-black group-hover:text-primary-gold transition-colors">Drop Confirmation</h4>
                                  <p className="text-[9px] text-gray-400 uppercase tracking-widest font-light">Supports PNG, JPG</p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Credential Fields */}
                          <div className="bg-white border border-black/[0.03] shadow-xl rounded-[40px] p-8 lg:p-10 flex flex-col justify-between relative">
                            <div className="space-y-6 relative">
                              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-black mb-2 flex items-center gap-2">
                                <ShieldCheck size={14} className="text-primary-gold" /> 
                                Declaration Ledger
                              </h3>
                              
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Contact Name</label>
                                  <input 
                                    type="text" placeholder="Principal buyer/business head"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/50 focus:bg-white transition-all duration-300"
                                    value={userDetails.name} onChange={(e) => setUserDetails({...userDetails, name: e.target.value})}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">WhatsApp Intelligence</label>
                                  <div className="flex gap-2 w-full overflow-hidden">
                                    <select className="w-16 bg-gray-50 border border-gray-200 rounded-xl px-2 text-xs font-bold text-black focus:outline-none focus:border-primary-gold/50 cursor-pointer shrink-0" value={userDetails.code} onChange={(e) => setUserDetails({...userDetails, code: e.target.value})}>
                                      <option value="+91">+91</option>
                                      <option value="+86">+86</option>
                                      <option value="+1">+1</option>
                                    </select>
                                    <input 
                                      type="tel" placeholder="WhatsApp number"
                                      className="flex-1 min-w-0 bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/50 focus:bg-white transition-all"
                                      value={userDetails.phone} onChange={(e) => setUserDetails({...userDetails, phone: e.target.value})}
                                    />
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">Reference ID / Notes</label>
                                  <input 
                                    type="text" placeholder="Optional requirements"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/50 focus:bg-white transition-all"
                                    value={transactionId} onChange={(e) => setTransactionId(e.target.value)}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="mt-10 space-y-4">
                              <button 
                                onClick={handleFinalSubmit}
                                disabled={isSubmitting || !userDetails.name || !userDetails.phone || !screenshot}
                                className={`group w-full h-16 rounded-full font-bold uppercase text-[11px] tracking-[0.3em] transition-all duration-500 flex items-center justify-center gap-3 shadow-lg
                                  ${isSubmitting || !userDetails.name || !userDetails.phone || !screenshot 
                                    ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed' 
                                    : 'bg-black text-white hover:bg-primary-gold active:scale-[0.98]'}`}
                              >
                                {isSubmitting ? (
                                  <><div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />Authenticating...</>
                                ) : (
                                  <>Submit for Verification<ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
                                )}
                              </button>
                              <p className="text-center text-[9px] uppercase tracking-widest text-gray-400 italic">By submitting, you authorize verification.</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center pt-4">
                          <button onClick={prevStep} className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 hover:text-black transition-colors">
                            Back to Payment Details
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* RIGHT COLUMN: STICKY FLOATING SUMMARY */}
                <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-32 pb-8">
                  <div className="bg-white border border-black/[0.03] rounded-[40px] p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-gold/[0.03] blur-[60px] rounded-full" />
                    
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                      <h3 className="font-display text-2xl text-black italic tracking-tight">Statement <span className="not-italic font-normal text-gray-400">Summary</span></h3>
                      <span className="px-3 py-1 bg-gray-50 text-[9px] font-bold tracking-widest text-gray-500 rounded-full uppercase border border-gray-100">
                        {cart.reduce((a, b) => a + b.quantity, 0)} Units
                      </span>
                    </div>

                    <div className="space-y-5 max-h-[260px] overflow-y-auto pr-3 custom-scrollbar-light mb-6 relative">
                      {cart.map((item) => (
                        <div key={item.productId} className="flex gap-4 items-center group">
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0 shadow-sm">
                            <img src={getSafeImageUrl(item.imageUrl)} className="w-full h-full object-cover transition-all duration-500" alt="" />
                          </div>
                          <div className="flex-grow min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black truncate leading-relaxed">{item.productName}</p>
                            <p className="text-[9px] text-gray-400 mt-0.5 uppercase tracking-widest font-medium">{item.quantity} × ₹{item.price.toLocaleString()}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[11px] font-bold text-black tracking-wide">₹{(item.price * item.quantity).toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4 border-t border-gray-100 pt-6 relative z-10">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        <span>Logistics Threshold</span>
                        <span className="text-green-600 font-medium">Complimentary</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        <span>Tax Metric (Export)</span>
                        <span>0.00</span>
                      </div>
                      
                      <div className="pt-4 mt-2 flex justify-between items-end border-t border-gray-100 border-dashed">
                        <div className="space-y-1">
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.3em]">Net Amount Payable</p>
                          <p className="text-4xl font-display text-black font-semibold tracking-tight">₹{totalPriceINR.toLocaleString()}</p>
                        </div>
                        <div className="flex flex-col items-end text-primary-gold">
                           <Globe size={16} />
                           <span className="text-[7px] font-bold uppercase tracking-[0.2em] mt-1.5 text-gray-400">INR BASE</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 p-4 bg-gray-50 border border-gray-100 rounded-2xl flex items-start gap-3">
                      <Lock className="mt-0.5 flex-shrink-0 text-primary-gold" size={14} />
                      <div>
                        <p className="text-[9px] font-bold text-black uppercase tracking-widest mb-0.5">Secured Vault Protocol</p>
                        <p className="text-[8px] font-light text-gray-400 uppercase tracking-widest leading-relaxed">Transactions monitored for anti-fraud parity.</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
              className="max-w-2xl mx-auto py-20 lg:py-28 text-center space-y-10 relative"
            >
              <div className="w-28 h-28 mx-auto relative group">
                <div className="absolute inset-0 bg-primary-gold/20 rounded-full blur-[20px]" />
                <div className="w-full h-full bg-white border border-primary-gold/30 rounded-full flex items-center justify-center relative z-10 shadow-xl">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }}>
                    <CheckCircle2 className="text-primary-gold" size={48} strokeWidth={1} />
                  </motion.div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <div className="h-px w-8 bg-primary-gold/50" />
                  <span className="text-[10px] font-bold text-primary-gold uppercase tracking-[0.5em]">
                    {paidTransactionId ? "Payment Confirmed" : "Queue Priority Locked"}
                  </span>
                  <div className="h-px w-8 bg-primary-gold/50" />
                </div>
                <h2 className="font-display text-4xl md:text-5xl text-black italic tracking-tight leading-tight">
                  {paidTransactionId ? (
                    <>Order Completed <span className="not-italic font-normal">Successfully</span></>
                  ) : (
                    <>Manifest <span className="not-italic font-normal">Submitted</span></>
                  )}
                </h2>
                <p className="text-gray-500 text-sm max-w-md mx-auto font-light pt-1">
                  {paidTransactionId
                    ? "Thank you for your order. Your payment has been verified and your order is now recorded in your account."
                    : "Our teams are syncing to verify your payload. Normal threshold: 5–30 minutes."}
                </p>
              </div>

              {completedOrder && (
                <div className="bg-white border border-black/[0.06] rounded-[28px] p-6 sm:p-8 shadow-xl text-left space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Order Reference</p>
                      <p className="text-sm font-bold text-black mt-0.5">
                        #{String(completedOrder.id || "").slice(-6).toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 border border-green-100 text-[10px] font-bold uppercase tracking-widest">
                        {String(completedOrder.method || "PAID").toUpperCase()} • PAID
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {(completedOrder.items || []).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-xs">
                        <img
                          src={getSafeImageUrl(item.imageUrl)}
                          alt={item.productName || "Item"}
                          className="w-12 h-12 rounded-xl object-cover bg-gray-50 border border-gray-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-black truncate">{item.productName || "Item"}</p>
                          <p className="text-[11px] text-gray-500">
                            {item.quantity} × ₹{Number(item.price || 0).toLocaleString()}
                          </p>
                        </div>
                        <p className="font-bold text-black shrink-0">
                          ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Payment ID</p>
                      <p className="text-xs font-mono text-gray-600">{completedOrder.paymentId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total Paid</p>
                      <p className="font-display text-2xl font-semibold text-black">
                        ₹{Number(completedOrder.total || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => navigate("/account?tab=orders")}
                  className="h-14 px-10 bg-black text-white text-[10px] font-bold uppercase tracking-[0.3em] rounded-full hover:bg-primary-gold shadow-lg w-full sm:w-auto transition-all"
                >
                  View My Orders
                </button>
                <button
                  onClick={() => navigate("/store")}
                  className="h-14 px-10 bg-white border border-gray-200 text-black text-[10px] font-bold uppercase tracking-[0.3em] rounded-full hover:border-black transition-all w-full sm:w-auto shadow-sm"
                >
                  Continue Shopping
                </button>
                <a
                  href="https://wa.me/9747758555"
                  target="_blank"
                  rel="noreferrer"
                  className="h-14 px-8 bg-white border border-gray-200 text-black text-[10px] font-bold uppercase tracking-[0.3em] rounded-full hover:bg-gray-50 transition-all flex items-center justify-center gap-2 w-full sm:w-auto shadow-sm"
                >
                  Support Direct
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile & Tablet Fixed Bottom Bar for Step 1 */}
      {!success && currentStep === 1 && cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-t border-[#171717]/10 px-3.5 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(23,23,23,0.08)]">
          <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] text-[#171717]/55 leading-tight">
                Total ({cart.reduce((a, b) => a + b.quantity, 0)} Units)
              </p>
              <p className="text-base font-bold text-[#171717] leading-tight">
                ₹{totalPriceINR.toLocaleString()}
              </p>
            </div>
            <button
              onClick={nextStep}
              disabled={!isUnlocked}
              className={`flex-1 max-w-[230px] h-11 px-4 rounded-full font-semibold text-xs flex items-center justify-center gap-1.5 transition-all duration-300 shadow-md whitespace-nowrap
                ${isUnlocked ? 'bg-[#2C1E14] text-white hover:bg-[#171717] active:scale-[0.99]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
            >
              Continue to Payment
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar-light::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar-light::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-light::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
        .custom-scrollbar-light::-webkit-scrollbar-thumb:hover { background: #D1D5DB; }
      `}} />
    </main>
  );
};

export default LuxuryWholesaleCheckout;
