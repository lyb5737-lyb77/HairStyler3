"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { Save, Lock } from "lucide-react";

// Default Prompts (mirrored from backend for UI initialization)
const DEFAULT_UI_PROMPTS: Record<string, string> = {
    style_transfer: `
task: ULTRA-AGGRESSIVE HAIR SWAP

Input 1: Target Face
Input 2: Target Hairstyle

Action:
IGNORE: Completely ignore the original hair from Input 1. Assume Input 1 is in a bald state.
APPLY: Apply the hairstyle from Input 2 onto the target.
MOLD: Shape the hair to fit the head perfectly, but DO NOT compromise the style's original form or volume.

Strict Rules:
HAIR PRIORITY: The result must look exactly like the hairstyle in Input 2. If you must choose between "facial naturalness" and "hair accuracy," prioritize HAIR ACCURACY.
SLIGHT RETOUCHING: Maintain the facial features of Input 1 as much as possible, but adjust for clear skin texture and a bright facial tone.
LENGTH ADJUSTMENT: If Input 1 is long, make it long; if short, make it short. Respect and reflect the original hair length of the target.
BACKGROUND: Use a studio-style background with subtle blurring to ensure the focus remains entirely on the hairstyle.

NO OUTPUT TEXT.
`,
    color_change: `
task: HAIR COLORIST

Input 1: Target Person Image
Input 2: Reference Color Image

Action:
1. IDENTIFY the exact hair color from Input 2.
2. SEGMENT the hair in Input 1 accurately.
3. RECOLOR the hair in Input 1 to match the color from Input 2.
4. BLEND the new color naturally with the lighting and texture of Input 1.
5. DO NOT change the person's face (Input 1), background, or clothing.

Strictly return ONLY the modified image.
`,
    recommendation: `
task: PERSONAL HAIR STYLIST

Input: User Image
Context: Gender: [Gender], Age: [Age]

Action:
1. Analyze the user's face shape (Input 1).
2. Select a trending hairstyle suitable for a [Gender] in their [Age].
3. Apply this hairstyle to the user's photo using high-quality photorealistic synthesis.
4. Ensure the hair texture and lighting match the original photo.

Output Format:
Return the image.
AND append a JSON summary at the very end of the response text (after the image logic):
\`\`\`json
{
  "styleName": "스타일 이름 (예: 소프트 레이어드 컷)",
  "color": "색상 이름 (예: 다크 브라운)",
  "reason": "이 스타일이 사용자에게 어울리는 이유 (한 문장, 한국어/Korean Only)"
}
\`\`\`
IMPORTANT: The JSON values MUST be in KOREAN.
`
};

export function SystemPromptManager() {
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
                // If not in DB, show default
                setContent(DEFAULT_UI_PROMPTS[selectedPrompt] || "");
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
            setMessage("에러: 저장 실패");
        } finally {
            setLoading(false);
        }
    };

    return (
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
                    <h2 className="font-bold text-lg text-white">
                        {PROMPT_TYPES.find(t => t.id === selectedPrompt)?.name}
                    </h2>
                    <span className="text-xs text-gray-500 font-mono">ID: {selectedPrompt}</span>
                </div>

                <div className="relative">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full h-[500px] bg-black border border-gray-800 rounded-lg p-4 font-mono text-sm text-gray-300 focus:border-salon-gold focus:outline-none custom-scrollbar leading-relaxed resize-none"
                        placeholder="프롬프트 내용을 입력하세요..."
                    />
                    {/* Changes Indicator */}
                    {content !== (DEFAULT_UI_PROMPTS[selectedPrompt] || "") && !loading && (
                        <div className="absolute bottom-4 right-4 text-[10px] text-yellow-500 opacity-50 pointer-events-none">
                            * Modified
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between mt-4">
                    <div className="text-sm h-5">
                        {message && (
                            <span className={`${message.includes("실패") || message.includes("Error") ? "text-red-400" : "text-green-400"} animate-fade-in`}>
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
                        {loading ? "저장 중..." : "설정 저장 (Save)"}
                    </button>
                </div>

                <p className="mt-4 text-xs text-gray-500 border-t border-white/5 pt-4">
                    * 이 프롬프트는 AI 이미지 생성 시 즉시 반영됩니다. 신중하게 수정해주세요.
                </p>
            </div>
        </div>
    );
}
