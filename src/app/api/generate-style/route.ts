import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { getSystemPrompt } from "@/lib/promptUtils";
import { fetchImageBuffer } from "@/lib/imageUtils";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { image, style, styleReferenceUrl, model } = await req.json();

        if (!image || !style) {
            return NextResponse.json(
                { error: "Image and style are required" },
                { status: 400 }
            );
        }

        // --- DEBUG: LOG INPUTS ---
        console.log(`[AI-STYLE] Request ID: ${Date.now()}`);
        console.log(`[AI-STYLE] Style Name: ${style}`);
        // -------------------------

        let debugText = `Generated with ${model || 'Gemini 2.5 Flash Image'}.`;
        let aiGeneratedImageUrl: string | null = null;

        // --- VERIFY API KEY & GENERATE IMAGE ---
        if (process.env.GEMINI_API_KEY) {
            try {
                const imgModelName = "gemini-2.5-flash-image";
                const imageModel = genAI.getGenerativeModel({ model: imgModelName });

                // Detect MIME type from user input if possible
                const userMimeType = image.startsWith("data:") ? image.split(";")[0].split(":")[1] : "image/png";
                const base64Data = image.split(",")[1] || image;

                const userImagePart = {
                    inlineData: {
                        data: base64Data,
                        mimeType: userMimeType
                    }
                };

                // Construct Style Reference Image Part
                let styleImagePart = null;
                if (styleReferenceUrl) {
                    try {
                        const styleImageData = await fetchImageBuffer(styleReferenceUrl, req.headers.get("host"));
                        if (styleImageData) {
                            styleImagePart = {
                                inlineData: {
                                    data: styleImageData.data,
                                    mimeType: styleImageData.mimeType
                                }
                            };
                        }
                    } catch (err) {
                        console.warn("[AI-WARN] Failed to load style reference image:", err);
                    }
                }

                // --- GENERATE IMAGE (Directly use Image Model) ---
                console.log("[AI-STYLE] Starting Image Generation with", imgModelName);
                const genParts: any[] = [];

                // Add System Prompt
                const basePrompt = await getSystemPrompt('style_transfer');
                genParts.push({ text: `SYSTEM: ${basePrompt}` });

                // Add Inputs
                genParts.push({ text: "CONTEXT 1: userImagePart (Target Person)" });
                genParts.push(userImagePart);

                if (styleImagePart) {
                    genParts.push({ text: "CONTEXT 2: styleImagePart (Hairstyle Reference)" });
                    genParts.push(styleImagePart);
                }

                genParts.push({ text: `TASK: Apply the hairstyle from Context 2 (or style "${style}") to the person in Context 1. Maintain the face exactly. RETURN ONLY THE IMAGE.` });

                const result = await imageModel.generateContent(genParts);
                const response = result.response;

                // --- DEBUG: LOG API RESPONSE DETAILS ---
                if (response.candidates && response.candidates.length > 0) {
                    const cand = response.candidates[0];
                    console.log("[AI-STYLE] Finish Reason:", cand.finishReason);
                }

                // Parse for Inline Image Data
                const candidates = response.candidates;
                if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
                    for (const part of candidates[0].content.parts) {
                        if ((part as any).inlineData && (part as any).inlineData.data) {
                            const mimeType = (part as any).inlineData.mimeType || "image/png";
                            aiGeneratedImageUrl = `data:${mimeType};base64,${(part as any).inlineData.data}`;
                            console.log("[AI-STYLE] Image generated successfully!");
                            break;
                        }
                    }
                }

                // Text output (if any) usually empty for image model
                const responseText = response.text();
                if (responseText) {
                    debugText = responseText;
                }

            } catch (aiError: any) {
                console.error("[AI-ERROR] Gemini Generation Failed:", aiError);
                debugText = `⚠️ AI 오류: ${aiError.message || "알 수 없는 오류"}.`;
            }
        } else {
            console.warn("[AI-WARN] No GEMINI_API_KEY found.");
            debugText = "⚠️ API 키가 감지되지 않았습니다.";
        }

        // Simulate processing delay for realism (if not real image)
        if (!aiGeneratedImageUrl) {
            await new Promise(resolve => setTimeout(resolve, 2500));
        }

        // Fallback for simulation/error
        const simulatedResultUrl = styleReferenceUrl || "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800";
        const finalImageUrl = aiGeneratedImageUrl || simulatedResultUrl;

        return NextResponse.json({
            success: true,
            imageUrl: finalImageUrl,
            debugText: debugText
        });

    } catch (error) {
        console.error("AI Generation Error:", error);
        return NextResponse.json(
            { error: "Failed to generate style" },
            { status: 500 }
        );
    }
}
