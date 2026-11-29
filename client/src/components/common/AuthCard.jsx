import { useEffect, useRef, useState } from "react";
import { Mail, ShieldCheck, ArrowRight, Lock } from "lucide-react";
import { BASE_URL } from "../../config";
import { useAuth } from "../../context/AuthContext";

export default function AuthCard({ onSuccess }) {
  const { login } = useAuth();

  const [step, setStep] = useState("email"); // "email" | "otp" | "password"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [googleClientId, setGoogleClientId] = useState(null);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    fetch(`${BASE_URL}/api/auth/google-config`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.clientId) setGoogleClientId(data.clientId);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          setError("");
          setIsSubmitting(true);
          try {
            const res = await fetch(`${BASE_URL}/api/auth/google`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              throw new Error(data?.error || "Google sign-in failed");
            }
            login(data.token, data.user);
            onSuccess?.(data.user);
          } catch (err) {
            setError(err.message || "Google sign-in failed");
          } finally {
            setIsSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width: 340,
        text: "continue_with",
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const timer = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(timer);
          initGoogle();
        }
      }, 250);
      return () => clearInterval(timer);
    }
  }, [googleClientId, login, onSuccess]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`${BASE_URL}/api/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data?.error || "Could not send OTP");
      }
      setIsNewUser(Boolean(data.isNewUser));
      setStep("otp");
      setInfo(`Verification code sent to ${email}`);
    } catch (err) {
      setError(err.message || "Could not send OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`${BASE_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, name }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data?.error || "Invalid OTP");
      }
      login(data.token, data.user);
      onSuccess?.(data.user);
    } catch (err) {
      setError(err.message || "OTP verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`${BASE_URL}/api/auth/password-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data?.error || "Invalid email or password");
      }
      login(data.token, data.user);
      onSuccess?.(data.user);
    } catch (err) {
      setError(err.message || "Sign-in failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-black/[0.04] rounded-[32px] p-8 shadow-xl space-y-6">
      {step === "email" ? (
        <form onSubmit={handleSendOtp} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 rounded-full bg-black text-white text-[11px] font-bold uppercase tracking-[0.25em] flex items-center justify-center gap-2 hover:bg-primary-gold transition-all disabled:opacity-50"
          >
            {isSubmitting ? "Sending OTP..." : "Send Email OTP"}
            <ArrowRight size={15} />
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setStep("password");
                setError("");
                setInfo("");
              }}
              className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
            >
              Sign in with Password
            </button>
          </div>
        </form>
      ) : step === "password" ? (
        <form onSubmit={handlePasswordLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 rounded-full bg-black text-white text-[11px] font-bold uppercase tracking-[0.25em] flex items-center justify-center gap-2 hover:bg-primary-gold transition-all disabled:opacity-50"
          >
            {isSubmitting ? "Signing In..." : "Sign In with Password"}
            <ArrowRight size={15} />
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError("");
                setPassword("");
              }}
              className="text-[10px] font-bold uppercase tracking-widest text-primary-gold hover:text-black transition-colors"
            >
              Use Email OTP Instead
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          {info && (
            <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium">
              {info}
            </div>
          )}

          {isNewUser && (
            <div className="space-y-2">
              <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">
                Full Name (New Account)
              </label>
              <input
                type="text"
                placeholder="Your name or business name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 ml-1">
              6-Digit OTP Code
            </label>
            <div className="relative">
              <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-gold" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-4 text-base tracking-[0.4em] font-mono text-black placeholder:text-gray-400 focus:outline-none focus:border-primary-gold/60 focus:bg-white transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || otp.length !== 6}
            className="w-full h-14 rounded-full bg-black text-white text-[11px] font-bold uppercase tracking-[0.25em] flex items-center justify-center gap-2 hover:bg-primary-gold transition-all disabled:opacity-50"
          >
            {isSubmitting ? "Verifying..." : isNewUser ? "Verify & Create Account" : "Verify & Sign In"}
            <ArrowRight size={15} />
          </button>

          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400 pt-1">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError("");
                setInfo("");
              }}
              className="hover:text-black transition-colors"
            >
              Change Email
            </button>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={isSubmitting}
              className="text-primary-gold hover:text-black transition-colors"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-gray-100" />
        <span className="px-3 text-[9px] font-bold uppercase tracking-widest text-gray-400">Or</span>
        <div className="flex-grow border-t border-gray-100" />
      </div>

      {googleClientId ? (
        <div className="flex justify-center" ref={googleBtnRef} />
      ) : (
        <div className="text-center p-3 rounded-xl bg-gray-50 border border-gray-100 text-[11px] text-gray-500">
          Google Sign-In is ready — add <code className="font-mono text-black">GOOGLE_CLIENT_ID</code> to <code className="font-mono text-black">.env</code> to enable it.
        </div>
      )}
    </div>
  );
}
