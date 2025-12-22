"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/useUserStore";
import Image from "next/image";
import Link from "next/link";
import { Scissors } from "lucide-react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { login } = useUserStore();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            router.push("/fitting");
        } catch (err: any) {
            if (err.code === 'auth/invalid-credential') {
                setError("이메일 또는 비밀번호가 올바르지 않습니다.");
            } else {
                setError(`로그인 오류: ${err.code} - ${err.message}`);
                console.error("Login Error Details:", err);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-salon-black flex flex-col items-center justify-center p-4 pb-32 relative overflow-hidden">
            {/* Blurred Background */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/login-bg.jpg" // Placeholder or specific image needed? Assuming a background image
                    alt="Background"
                    fill
                    className="object-cover opacity-30 blur-xl scale-110"
                    priority
                />
            </div>

            <div className="w-full max-w-md bg-glass-panel border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-md relative z-10">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-salon-gold rounded-xl flex items-center justify-center shadow-glow mb-4">
                        <Scissors className="w-7 h-7 text-black" />
                    </div>
                    <h1 className="text-2xl font-display font-bold text-white">HairStyler<span className="text-salon-gold">3</span></h1>
                    <p className="text-gray-400 text-sm">AI 기반 프로페셔널 스타일링 시스템</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm text-gray-300 font-medium ml-1">이메일</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-salon-gold/50 focus:ring-1 focus:ring-salon-gold/50 transition-all"
                            placeholder="name@example.com"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm text-gray-300 font-medium ml-1">비밀번호</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-salon-gold/50 focus:ring-1 focus:ring-salon-gold/50 transition-all"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-salon-gold hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition-all shadow-glow disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                    >
                        {loading ? "로그인 중..." : "로그인"}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-400">
                    계정이 없으신가요?{" "}
                    <Link href="/signup" className="text-salon-gold hover:text-white transition-colors font-medium">
                        회원가입
                    </Link>
                </div>
            </div>
        </div>
    );
}
