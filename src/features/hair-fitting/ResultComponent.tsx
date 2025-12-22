"use client";

import Image from "next/image";
import { Download, Mail, RotateCcw, CheckCircle, Grid } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";
import { useState, useEffect } from "react";

interface ResultComponentProps {
    resultImage: string;
    description?: string | null;
    onReset: () => void;
    onReselect: () => void;
}

// Helper: Extract JSON from text if present
function parseResultText(text?: string | null) {
    if (!text) return null;
    try {
        const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
        if (jsonMatch && jsonMatch[1]) {
            return JSON.parse(jsonMatch[1]);
        }
        // Fallback for raw JSON
        if (text.trim().startsWith('{')) return JSON.parse(text);
    } catch (e) {
        return null;
    }
    return null;
}

export function ResultComponent({ resultImage, description, onReset, onReselect }: ResultComponentProps) {
    const { deductCredit, credits } = useUserStore();
    const [downloaded, setDownloaded] = useState(false);

    // Email State
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailInput, setEmailInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "error">("idle");

    // Debug logging
    useEffect(() => {
        console.log("[ResultComponent] Rendered with image:", resultImage);
        console.log("[ResultComponent] Description (AI Debug Text):", description);
    }, [resultImage]);

    const handleDownload = async () => {
        if (credits < 1) {
            alert("보유 크레딧이 부족합니다. (필요: 1)");
            return;
        }
        if (await deductCredit(1)) {
            const link = document.createElement("a");
            link.href = resultImage;
            link.download = "hairstyler-result.png";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setDownloaded(true);
            setTimeout(() => setDownloaded(false), 3000);
        }
    };

    const handleEmailClick = () => {
        if (credits < 2) {
            alert("보유 크레딧이 부족합니다. (필요: 2)");
            return;
        }
        setShowEmailModal(true);
    };

    const handleSendEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!emailInput) return;

        setIsSending(true);
        setEmailStatus("idle");

        try {
            const response = await fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: emailInput,
                    image: resultImage,
                    description
                }),
            });

            if (response.ok) {
                if (await deductCredit(2)) {
                    setEmailStatus("success");
                    setTimeout(() => {
                        setShowEmailModal(false);
                        setEmailStatus("idle");
                        setEmailInput("");
                    }, 2000);
                }
            } else {
                setEmailStatus("error");
            }
        } catch (error) {
            console.error(error);
            setEmailStatus("error");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col relative bg-gradient-to-b from-salon-charcoal to-salon-black">
            {/* Header / Toolbar */}
            <div className="absolute top-4 right-4 z-20 flex gap-3">
                <button
                    onClick={handleDownload}
                    disabled={downloaded}
                    className="flex items-center gap-2 px-4 py-2 bg-salon-gold text-black rounded-full font-bold text-sm hover:bg-white transition-all disabled:opacity-50"
                >
                    {downloaded ? <CheckCircle className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    {downloaded ? "저장됨" : "저장"}
                </button>
                <button
                    onClick={handleEmailClick}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-full font-bold text-sm hover:bg-white/20 transition-all disabled:opacity-50"
                >
                    <Mail className="w-4 h-4" />
                    이메일 (2C)
                </button>
            </div>

            {/* Main Image Area */}
            <div className="flex-1 relative overflow-hidden flex flex-col items-center justify-center p-8">
                <div className="relative w-full h-full max-w-lg aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5">
                    <Image
                        src={resultImage}
                        alt="Result"
                        fill
                        className="object-cover"
                        unoptimized
                    />

                    {/* Overlay Label containing AI Text */}
                    {/* Overlay Label containing AI Text - Only show if valid metadata (JSON) exists */}
                    {(() => {
                        const metadata = parseResultText(description);
                        if (metadata) {
                            return (
                                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 pt-24 text-center">
                                    <div className="animate-fade-in-up">
                                        <h3 className="text-white text-xl font-bold mb-1">{metadata.styleName || "AI Recommended Style"}</h3>
                                        <div className="flex items-center justify-center gap-2 text-sm mb-2">
                                            <span className="px-2 py-0.5 bg-salon-gold/20 text-salon-gold rounded border border-salon-gold/30">
                                                {metadata.color || "Premium Color"}
                                            </span>
                                        </div>
                                        <p className="text-gray-300 text-xs leading-relaxed max-w-xs mx-auto opacity-90">
                                            "{metadata.reason}"
                                        </p>
                                    </div>
                                </div>
                            );
                        }
                        return null;
                    })()}
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="h-20 bg-salon-black/50 backdrop-blur-md border-t border-white/5 flex items-center justify-between px-8">
                <div className="flex items-center gap-2 md:gap-4">
                    <button
                        onClick={onReset}
                        className="text-gray-400 hover:text-white flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 hover:bg-white/5 rounded-lg transition-colors"
                        title="처음으로"
                    >
                        <RotateCcw className="w-5 h-5 md:w-4 md:h-4" />
                        <span className="hidden md:inline">처음으로</span>
                    </button>
                    <button
                        onClick={onReselect}
                        className="text-white flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors border border-white/10"
                        title="스타일 다시 고르기"
                    >
                        <Grid className="w-5 h-5 md:w-4 md:h-4" />
                        <span className="hidden md:inline">스타일 다시 고르기</span>
                    </button>
                </div>

                <p className="text-xs text-gray-600">
                    * 이미지는 세션 종료 후 자동 삭제됩니다.
                </p>
            </div>

            {/* Email Modal */}
            {showEmailModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#111] border border-gray-800 rounded-xl p-6 max-w-sm w-full relative shadow-2xl">
                        <button
                            onClick={() => setShowEmailModal(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                        >
                            ×
                        </button>

                        <h3 className="text-lg font-display text-white mb-2">이미지 전송</h3>
                        <p className="text-gray-400 text-xs mb-6">결과 이미지를 받을 이메일 주소를 입력하세요.</p>

                        <form onSubmit={handleSendEmail} className="space-y-4">
                            <div className="relative group">
                                <div className="absolute left-0 bottom-0 w-0 h-[1px] bg-salon-gold transition-all duration-300 group-hover:w-full" />
                                <input
                                    type="email"
                                    value={emailInput}
                                    onChange={(e) => setEmailInput(e.target.value)}
                                    className="peer w-full bg-transparent border-b border-gray-800 focus:border-salon-gold py-2 px-1 text-white outline-none transition-all duration-300 placeholder-transparent text-sm"
                                    placeholder="Email"
                                    required
                                />
                                <label className="absolute left-1 top-2 text-gray-500 duration-300 transform origin-[0] peer-focus:text-salon-gold peer-focus:font-medium text-xs tracking-wide flex items-center gap-2 peer-focus:-translate-y-5 peer-focus:scale-85 peer-not-placeholder-shown:-translate-y-5 peer-not-placeholder-shown:scale-85">
                                    이메일 주소
                                </label>
                            </div>

                            {emailStatus === "success" && (
                                <div className="text-xs text-green-400 bg-green-400/10 p-2 rounded">
                                    전송되었습니다! 확인해 보세요.
                                </div>
                            )}
                            {emailStatus === "error" && (
                                <div className="text-xs text-red-400 bg-red-400/10 p-2 rounded">
                                    전송 실패. 다시 시도해 주세요.
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSending || emailStatus === "success"}
                                className="w-full bg-salon-gold hover:bg-[#F3E5AB] text-black font-bold py-3 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isSending ? (
                                    <>
                                        <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                        전송 중...
                                    </>
                                ) : (
                                    <>
                                        <Mail className="w-4 h-4" />
                                        {emailStatus === "success" ? "전송 완료" : "이미지 보내기"}
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
