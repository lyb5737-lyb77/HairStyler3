"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Lock, Eye, EyeOff, ArrowRight, Fingerprint } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";

export default function Home() {
  const router = useRouter();
  const [loginId, setLoginId] = useState(""); // This will be used as Email
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, resetPassword } = useUserStore();
  const [error, setError] = useState("");

  // Password Reset State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  // Scanner Logic
  const scannerRef = useRef<HTMLDivElement>(null);
  const afterLayerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animationFrameId: number;
    let startTime: number | null = null;
    const duration = 3000; // 3 seconds per sweep

    const updateScanner = () => {
      if (scannerRef.current && afterLayerRef.current && containerRef.current) {
        const scannerRect = scannerRef.current.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();

        // Calculate percentage (0 to 100) based on actual position
        let percentage = ((scannerRect.left - containerRect.left) / containerRect.width) * 100;

        // Clamp value
        percentage = Math.max(0, Math.min(100, percentage));

        // Update mask to follow the scanner
        afterLayerRef.current.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
      }
      animationFrameId = requestAnimationFrame(updateScanner);
    };

    animationFrameId = requestAnimationFrame(updateScanner);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Using loginId as email for authentication
      await login(loginId, password);
      router.push("/fitting");
    } catch (err: any) {
      console.error("Login failed:", err);
      setIsLoading(false);
      // Simple error handling for now
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Invalid ID or Password.");
      } else if (err.code === 'auth/invalid-email') {
        setError("Invalid Email format.");
      } else {
        setError("Login failed. Please try again.");
      }
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;

    try {
      if (resetPassword) {
        await resetPassword(resetEmail);
        setResetMessage("Password reset email sent! Check your inbox.");
        setTimeout(() => {
          setShowResetModal(false);
          setResetMessage("");
          setResetEmail("");
        }, 3000);
      }
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/user-not-found') {
        setResetMessage("Email not found.");
      } else {
        setResetMessage("Failed to send reset email.");
      }
    }
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col lg:flex-row relative selection:bg-salon-gold selection:text-black bg-salon-black text-white font-sans">


      {/* Left Section: Visual Experience (Scanner) */}
      <div ref={containerRef} className="absolute inset-0 lg:static lg:w-[65%] h-full overflow-hidden relative group bg-black">
        {/* 1. Base Layer (Original) */}
        {/* 1. Base Layer (Original) */}
        <div
          className="absolute inset-0 bg-center transition-transform duration-[10s] ease-linear hover:scale-105"
          style={{
            backgroundImage: "url('/imege/befor.png')",
            backgroundSize: '90%',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Overlay removed */}
        </div>

        {/* 2. Scanned Layer (Target) */}
        <div
          ref={afterLayerRef}
          className="absolute inset-0 w-full h-full bg-center"
          style={{
            backgroundImage: "url('/imege/after.png')",
            clipPath: 'inset(0 100% 0 0)',
            backgroundSize: '90%',
            backgroundRepeat: 'no-repeat'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-salon-gold/10 to-transparent mix-blend-overlay"></div>
        </div>

        {/* 3. The Scanning Laser */}
        <div ref={scannerRef} className="absolute top-0 bottom-0 w-[2px] bg-salon-gold shadow-[0_0_10px_#D4AF37,0_0_20px_#D4AF37] z-10 animate-scan-horizontal">
          <div className="absolute top-1/2 left-[-4px] w-[10px] h-[40px] bg-white rounded-[4px] -translate-y-1/2 shadow-[0_0_15px_white]" />
          <div className="absolute top-0 bottom-0 -left-4 w-8 bg-white/10 backdrop-blur-[2px]" />
        </div>

        {/* Overlays */}
        <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-salon-black via-transparent to-salon-black/40 pointer-events-none" />

        {/* Main Copy */}
        <div className="absolute bottom-12 left-8 lg:bottom-20 lg:left-16 z-10">
          <div className="flex items-center gap-3 mb-4 animate-float">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-salon-gold opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-salon-gold" />
            </span>
            <span className="text-salon-gold text-sm font-display tracking-[0.3em] uppercase">AI HairStyler v3.0</span>
          </div>
          <h1 className="text-5xl lg:text-7xl font-display font-bold leading-none text-white drop-shadow-2xl">
            Define Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-salon-gold via-[#fff5d0] to-salon-gold italic font-serif">
              Signature Vibe
            </span>
          </h1>
          <p className="mt-6 text-gray-300 font-light tracking-wide max-w-md border-l-2 border-salon-gold pl-4 text-lg">
            Experience the transformation.<br />
            From classic chic to glamorous volume in seconds.
          </p>
        </div>
      </div>

      {/* Right Section: Login Interface */}
      <div className="absolute inset-0 flex items-center justify-center lg:static lg:w-[35%] lg:bg-[#080808] z-20 px-6 relative pointer-events-none lg:pointer-events-auto">

        {/* Mobile overlay background when active (optional implementation, for now keeping simple) */}
        <div className="absolute inset-0 bg-black/80 lg:hidden -z-10 backdrop-blur-md" />

        {/* Ambient Glows */}
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-salon-gold/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-ai-neon/5 rounded-full blur-[100px] pointer-events-none" />

        {/* Login Card */}
        <div className="pointer-events-auto w-full max-w-sm p-8 lg:p-10 rounded-2xl glass-panel relative z-10 transition-all duration-500 hover:shadow-[0_20px_60px_rgba(212,175,55,0.15)] bg-black/40 lg:bg-transparent">

          {/* Logo Area */}
          <div className="text-center mb-12">
            <div className="relative inline-flex items-center justify-center w-24 h-24 mb-6 group cursor-pointer">
              <div className="absolute inset-0 border border-salon-gold/20 rounded-full animate-[spin_8s_linear_infinite]" />
              <div className="absolute inset-2 border border-dashed border-salon-gold/40 rounded-full animate-[spin_12s_linear_infinite_reverse]" />
              <div className="absolute inset-0 rounded-full bg-salon-gold/5 group-hover:bg-salon-gold/10 transition-colors" />
              <Sparkles className="w-8 h-8 text-salon-gold" />
            </div>
            <h2 className="text-3xl font-display text-white mb-2">Designer Access</h2>
            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 tracking-[0.2em] uppercase">
              <span>PRO</span>
              <span className="w-1 h-1 bg-salon-gold rounded-full" />
              <span>STUDIO</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-8">
            {error && (
              <div className="text-red-500 text-sm text-center bg-red-500/10 p-2 rounded border border-red-500/20">
                {error}
              </div>
            )}
            <div className="relative group">
              <div className="absolute left-0 bottom-0 w-0 h-[1px] bg-salon-gold transition-all duration-300 group-hover:w-full" />
              <input
                type="text"
                id="designerId"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="peer floating-input w-full bg-transparent border-b border-gray-800 focus:border-salon-gold py-4 px-1 text-white text-lg outline-none transition-all duration-300 placeholder-transparent"
                placeholder="ID"
                autoComplete="off"
              />
              <label
                htmlFor="designerId"
                className="absolute left-1 top-4 text-gray-500 duration-300 transform origin-[0] peer-focus:text-salon-gold peer-focus:font-medium text-sm tracking-wide flex items-center gap-2 peer-focus:-translate-y-6 peer-focus:scale-85 peer-not-placeholder-shown:-translate-y-6 peer-not-placeholder-shown:scale-85"
              >
                <Lock className="w-3 h-3" /> ID Number
              </label>
            </div>

            <div className="relative group">
              <div className="absolute left-0 bottom-0 w-0 h-[1px] bg-salon-gold transition-all duration-300 group-hover:w-full" />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="peer floating-input w-full bg-transparent border-b border-gray-800 focus:border-salon-gold py-4 px-1 text-white text-lg outline-none transition-all duration-300 placeholder-transparent"
                placeholder="Password"
              />
              <label
                htmlFor="password"
                className="absolute left-1 top-4 text-gray-500 duration-300 transform origin-[0] peer-focus:text-salon-gold peer-focus:font-medium text-sm tracking-wide flex items-center gap-2 peer-focus:-translate-y-6 peer-focus:scale-85 peer-not-placeholder-shown:-translate-y-6 peer-not-placeholder-shown:scale-85"
              >
                <Lock className="w-3 h-3" /> Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-4 text-gray-600 hover:text-white transition-colors p-2"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center cursor-pointer group select-none">
                <input type="checkbox" className="peer sr-only" defaultChecked />
                <div className="w-9 h-5 bg-gray-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-500 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-salon-gold peer-checked:after:bg-white shadow-inner relative transition-colors duration-200" />
                <span className="ml-3 text-xs text-gray-400 group-hover:text-white transition-colors uppercase tracking-wide">
                  Auto Login
                </span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(loginId); // Pre-fill if they typed it
                  setShowResetModal(true);
                }}
                className="text-xs text-gray-500 hover:text-salon-gold transition-colors uppercase tracking-wide"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="relative w-full overflow-hidden bg-gradient-to-r from-salon-gold via-[#F3E5AB] to-salon-gold text-black font-bold py-4 rounded-lg shadow-[0_0_20px_rgba(212,175,55,0.3)] transform hover:-translate-y-[2px] transition-all duration-300 group mt-8 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-shimmer" />
              <div className="flex items-center justify-center gap-3 relative z-10">
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span className="tracking-widest uppercase text-sm">Processing...</span>
                  </>
                ) : (
                  <>
                    <span className="tracking-widest uppercase text-sm">Login</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </button>

            {/* User Registration Button */}
            <button
              type="button"
              onClick={() => router.push('/signup')}
              className="w-full mt-3 lg:mt-4 bg-white/10 hover:bg-white/20 text-white font-medium py-2 lg:py-3 rounded-lg transition-colors border border-white/10 uppercase tracking-widest text-xs"
            >
              사용자 등록 (User Registration)
            </button>
          </form>

          <div className="mt-10 text-center border-t border-gray-800 pt-6">
            <p className="text-[10px] text-gray-600 uppercase tracking-[0.2em] font-mono">
              System Secure <span className="text-green-500">●</span> Online
            </p>
          </div>
        </div>
      </div>

      {/* Futuristic Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center backdrop-blur-xl animate-in fade-in duration-300">
          <div className="relative w-32 h-32 mb-10">
            <div className="absolute inset-0 flex items-center justify-center">
              <Fingerprint className="w-12 h-12 text-salon-gold animate-pulse" />
            </div>
            <div className="absolute inset-0 border-t-2 border-salon-gold rounded-full animate-spin" />
            <div className="absolute inset-4 border-b-2 border-ai-neon rounded-full animate-spin [animation-direction:reverse] [animation-duration:3s]" />
          </div>
          <h3 className="text-2xl font-display text-white tracking-[0.3em] mb-2">AUTHENTICATING</h3>
          <p className="text-salon-gold text-xs font-mono mb-8 animate-pulse">Verifying Biometric Data...</p>
          <div className="w-64 h-1 bg-gray-900 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-salon-gold to-ai-neon animate-[width_2s_ease-in-out_infinite] w-[30%]" />
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#111] border border-gray-800 rounded-xl p-8 max-w-sm w-full relative shadow-2xl">
            <button
              onClick={() => setShowResetModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
              ×
            </button>

            <h3 className="text-xl font-display text-white mb-2">Reset Password</h3>
            <p className="text-gray-400 text-sm mb-6">Enter your email address to receive a password reset link.</p>

            <form onSubmit={handleResetPassword}>
              <div className="relative group mb-6">
                <div className="absolute left-0 bottom-0 w-0 h-[1px] bg-salon-gold transition-all duration-300 group-hover:w-full" />
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="peer w-full bg-transparent border-b border-gray-800 focus:border-salon-gold py-3 px-1 text-white outline-none transition-all duration-300 placeholder-transparent"
                  placeholder="Email"
                  required
                />
                <label className="absolute left-1 top-3 text-gray-500 duration-300 transform origin-[0] peer-focus:text-salon-gold peer-focus:font-medium text-xs tracking-wide flex items-center gap-2 peer-focus:-translate-y-5 peer-focus:scale-85 peer-not-placeholder-shown:-translate-y-5 peer-not-placeholder-shown:scale-85">
                  Email Address
                </label>
              </div>

              {resetMessage && (
                <div className={`text-sm mb-4 p-2 rounded ${resetMessage.includes("sent") ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"}`}>
                  {resetMessage}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-salon-gold hover:bg-[#F3E5AB] text-black font-bold py-3 rounded-lg transition-colors"
              >
                Send Reset Link
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
