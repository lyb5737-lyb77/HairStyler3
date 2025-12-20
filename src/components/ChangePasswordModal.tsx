"use client";

import { useState } from "react";
import { useUserStore } from "@/store/useUserStore";
import { Lock } from "lucide-react";

export function ChangePasswordModal() {
    const { changePassword, logout } = useUserStore();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password.length < 6) {
            setError("비밀번호는 최소 6자 이상이어야 합니다.");
            return;
        }

        if (password !== confirm) {
            setError("비밀번호가 일치하지 않습니다.");
            return;
        }

        setLoading(true);
        try {
            await changePassword(password);
            alert("비밀번호가 변경되었습니다. 새로운 비밀번호로 서비스를 이용해주세요.");
        } catch (err) {
            console.error(err);
            setError("비밀번호 변경 실패. 다시 시도해주세요.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-[#111] border border-salon-gold/30 rounded-2xl w-full max-w-md p-8 relative shadow-[0_0_40px_rgba(212,175,55,0.1)]">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-salon-gold/10 rounded-full mb-4">
                        <Lock className="w-8 h-8 text-salon-gold" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">비밀번호 변경 필요</h2>
                    <p className="text-gray-400 text-sm">
                        최초 로그인이 감지되었습니다. <br />
                        보안을 위해 비밀번호를 변경해주세요.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-300 text-xs text-center">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs text-gray-500 uppercase tracking-wider ml-1">새 비밀번호</label>
                        <input
                            type="password"
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-salon-gold focus:outline-none transition-colors"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="6자 이상 입력"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs text-gray-500 uppercase tracking-wider ml-1">비밀번호 확인</label>
                        <input
                            type="password"
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-salon-gold focus:outline-none transition-colors"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            placeholder="비밀번호 재입력"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-salon-gold hover:bg-white text-black font-bold py-4 rounded-lg transition-all shadow-glow mt-4"
                    >
                        {loading ? "변경 중..." : "비밀번호 변경 및 시작하기"}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => logout()}
                        className="text-xs text-gray-600 hover:text-gray-400 underline"
                    >
                        다음에 변경하기 (로그아웃)
                    </button>
                </div>
            </div>
        </div>
    );
}
