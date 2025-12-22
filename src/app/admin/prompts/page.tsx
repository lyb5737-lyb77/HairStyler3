"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase"; // Client SDK
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import { Lock, Save, RotateCcw } from "lucide-react";

export default function AdminPromptsPage() {
    const [selectedPrompt, setSelectedPrompt] = useState("style_transfer");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const PROMPT_TYPES = [
        { id: "style_transfer", name: "스타일 합성 (Style Transfer)" },
        { id: "color_change", name: "헤어 컬러 (Color Change)" },
        { id: "recommendation", name: "스타일 추천 (Recommendation)" },
    ];

    useEffect(() => {
        setLoading(true);
        // Subscribe to changes
        const unsub = onSnapshot(doc(db, "system_prompts", selectedPrompt), (docSnap) => {
            if (docSnap.exists()) {
                setContent(docSnap.data().content || "");
            } else {
                setContent("");
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching prompt:", error);
            setMessage("Error fetching prompt. Check permissions.");
            setLoading(false);
        });

        return () => unsub();
    }, [selectedPrompt]);

    const handleSave = async () => {
        if (!content) return;
        setLoading(true);
        try {
            await setDoc(doc(db, "system_prompts", selectedPrompt), {
                content: content,
                updatedAt: new Date()
            });
            setMessage("저장되었습니다.");
            setTimeout(() => setMessage(""), 3000);
        } catch (error) {
            console.error("Error saving:", error);
            setMessage("저장 실패. 권한을 확인하세요.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-salon-black text-white p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-salon-gold/20 rounded-lg">
                        <Lock className="w-6 h-6 text-salon-gold" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-display font-bold">시스템 프롬프트 관리</h1>
                        <p className="text-gray-400 text-sm">AI 동작 방식을 실시간으로 수정합니다.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Sidebar */}
                    <div className="space-y-2">
                        {PROMPT_TYPES.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => setSelectedPrompt(type.id)}
                                className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${selectedPrompt === type.id
                                        ? "bg-salon-gold text-black font-bold"
                                        : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                                    }`}
                            >
                                {type.name}
                            </button>
                        ))}
                    </div>

                    {/* Editor Area */}
                    <div className="lg:col-span-3 bg-[#111] p-6 rounded-xl border border-white/10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-lg">{PROMPT_TYPES.find(t => t.id === selectedPrompt)?.name}</h2>
                            <span className="text-xs text-xs text-gray-500 font-mono">ID: {selectedPrompt}</span>
                        </div>

                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full h-[500px] bg-black border border-gray-800 rounded-lg p-4 font-mono text-sm text-gray-300 focus:border-salon-gold focus:outline-none custom-scrollbar leading-relaxed resize-none"
                            placeholder="프롬프트 내용을 입력하세요..."
                        />

                        <div className="flex items-center justify-between mt-4">
                            <div className="text-sm">
                                {message && (
                                    <span className={`${message.includes("실패") || message.includes("Error") ? "text-red-400" : "text-green-400"}`}>
                                        {message}
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-2 bg-salon-gold hover:bg-white text-black font-bold rounded-lg transition-colors disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {loading ? "처리 중..." : "저장 (Save)"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
