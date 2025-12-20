"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/useUserStore";
import Link from "next/link";
import { Scissors, ArrowLeft } from "lucide-react";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { signup } = useUserStore();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        setLoading(true);

        try {
            await signup(email);
            setSuccessMessage("임시 비밀번호가 이메일로 전송되었습니다! 로그인 후 비밀번호를 변경해주세요.");
            setTimeout(() => {
                router.push("/");
            }, 3000);
        } catch (err: any) {
            if (err.code === 'auth/email-already-in-use') {
                setError("이미 사용 중인 이메일입니다.");
            } else if (err.code === 'auth/invalid-email') {
                setError("유효하지 않은 이메일 형식입니다.");
            } else {
                setError("회원가입 중 오류가 발생했습니다. 다시 시도해주세요.");
                console.error(err);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-salon-black flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-glass-panel border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-md relative">
                <Link href="/" className="absolute top-6 left-6 text-gray-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </Link>

                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-salon-gold rounded-xl flex items-center justify-center shadow-glow mb-4">
                        <Scissors className="w-7 h-7 text-black" />
                    </div>
                    <h1 className="text-2xl font-display font-bold text-white">HairStyler<span className="text-salon-gold">3</span></h1>
                    <p className="text-gray-400 text-sm">새 계정 만들기</p>
                </div>

                {successMessage ? (
                    <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
                        <h3 className="text-green-400 font-bold mb-2">가입 완료!</h3>
                        <p className="text-gray-300 text-sm">{successMessage}</p>
                        <div className="mt-4 text-xs text-gray-500">잠시 후 이동합니다...</div>
                    </div>
                ) : (
                    <form onSubmit={handleSignup} className="space-y-5">
                        {error && (
                            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700 text-sm text-gray-300">
                            <p>회원가입 시 입력한 이메일로 <b>임시 비밀번호</b>가 전송됩니다.</p>
                            <p className="mt-1 text-xs text-gray-500">* 최초 로그인 후 비밀번호를 변경해야 합니다.</p>
                        </div>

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

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-salon-gold hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition-all shadow-glow disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? "가입 및 암호 전송" : "회원가입"}
                        </button>
                    </form>
                )}

                <div className="mt-6 text-center text-sm text-gray-400">
                    이미 계정이 있으신가요?{" "}
                    <Link href="/" className="text-salon-gold hover:text-white transition-colors font-medium">
                        로그인
                    </Link>
                </div>
            </div>
        </div>
    );
}
