import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { getSystemPrompt } from "@/lib/promptUtils";
import { fetchImageBuffer } from "@/lib/imageUtils";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { image, styleReferenceUrl, style } = await req.json();
        // Mapping for consistency with hair-style API:
        // styleReferenceUrl = Color Source Image
        // style = Color Description or Name

        if (!image || !styleReferenceUrl) {
            return NextResponse.json(
                { error: "Image and style reference are required" },
                { status: 400 }
            );
        }

        // --- DEBUG: LOG INPUTS ---
        console.log(`[AI-COLOR] Request ID: ${Date.now()}`);
        console.log(`[AI-COLOR] Target Color Desc: ${style}`);
        // -------------------------

        let debugText = `Generated with Gemini 2.5 Flash Image.`;
        let aiGeneratedImageUrl: string | null = null;

        // --- VERIFY API KEY & GENERATE IMAGE ---
        if (process.env.GEMINI_API_KEY) {
            try {
                const imgModelName = "gemini-2.5-flash-image";
                const imageModel = genAI.getGenerativeModel({ model: imgModelName });

                // User Image (Target)
                // Detect MIME type from user input if possible
                const userMimeType = image.startsWith("data:") ? image.split(";")[0].split(":")[1] : "image/png";
                const base64Data = image.split(",")[1] || image;

                const userImagePart = {
                    inlineData: {
                        data: base64Data,
                        mimeType: userMimeType
                    }
                };

                // Reference Image (Color Source)
                let refImagePart = null;
                console.log(`[AI-COLOR-DEBUG] Processing Reference Image URL: ${styleReferenceUrl}`);

                try {
                    const refImageData = await fetchImageBuffer(styleReferenceUrl, req.headers.get("host"));
                    if (refImageData) {
                        console.log(`[AI-COLOR-DEBUG] Reference Image Loaded. Size: ${refImageData.data.length}, Mime: ${refImageData.mimeType}`);
                        refImagePart = {
                            inlineData: {
                                data: refImageData.data,
                                mimeType: refImageData.mimeType
                            }
                        };
                    } else {
                        console.error(`[AI-COLOR-ERROR] fetchImageBuffer returned null for: ${styleReferenceUrl}`);
                    }
                } catch (imgErr) {
                    console.error(`[AI-COLOR-ERROR] Image fetch exception:`, imgErr);
                }

                if (!refImagePart) {
                    throw new Error(`Failed to load reference image: ${styleReferenceUrl}`);
                }

                // --- GENERATE IMAGE (Directly use Image Model) ---
                console.log("[AI-COLOR] Starting Image Generation with", imgModelName);
                const genParts: any[] = [];

                // Add System Prompt (Restored to color_change with new structure)
                const basePrompt = await getSystemPrompt('color_change');
                genParts.push({ text: `SYSTEM: ${basePrompt}` });

                // Add Inputs
                genParts.push({ text: "CONTEXT 1: userImagePart (Target Person)" });
                genParts.push(userImagePart);
                genParts.push({ text: "CONTEXT 2: styleImagePart (Hairstyle Reference)" }); // Label matched to style API
                genParts.push(refImagePart);

                genParts.push({ text: `TASK: Apply the hairstyle from Context 2 (or style "${style}") to the person in Context 1. Maintain the face exactly. RETURN ONLY THE IMAGE.` });

                const result = await imageModel.generateContent(genParts);
                const response = result.response;

                // --- DEBUG: LOG API RESPONSE DETAILS ---
                if (response.candidates && response.candidates.length > 0) {
                    const cand = response.candidates[0];
                    console.log("[AI-COLOR] Finish Reason:", cand.finishReason);
                }

                // Parse for Inline Image Data
                const candidates = response.candidates;
                if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
                    for (const part of candidates[0].content.parts) {
                        if ((part as any).inlineData && (part as any).inlineData.data) {
                            const mimeType = (part as any).inlineData.mimeType || "image/png";
                            aiGeneratedImageUrl = `data:${mimeType};base64,${(part as any).inlineData.data}`;
                            console.log("[AI-COLOR] Image generated successfully!");
                            break;
                        }
                    }
                }

                // Text output (if any)
                const responseText = response.text();
                if (responseText) {
                    debugText = responseText;
                }

            } catch (aiError: any) {
                console.error("[AI-COLOR-ERROR] Gemini Generation Failed:", aiError);
                debugText = `⚠️ AI 오류: ${aiError.message || "알 수 없는 오류"}.`;
            }
        } else {
            console.warn("[AI-WARN] No GEMINI_API_KEY found.");
            debugText = "⚠️ API 키가 감지되지 않았습니다.";
        }

        // Simulate processing delay for realism (if not real image, strict parity with generate-style)
        if (!aiGeneratedImageUrl) {
            await new Promise(resolve => setTimeout(resolve, 2500));
        }

        // Fallback for simulation/error (Parity with generate-style)
        // If AI failed, show the color reference image so user sees something.
        const simulatedResultUrl = styleReferenceUrl || "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800";
        const finalImageUrl = aiGeneratedImageUrl || simulatedResultUrl;

        return NextResponse.json({
            success: true,
            imageUrl: finalImageUrl,
            debugText: debugText
        });

    } catch (error) {
        console.error("Color Gen Error:", error);

        // Final Safety Fallback like generate-style
        return NextResponse.json({
            success: true,
            imageUrl: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800", // Basic fallback
            debugText: "⚠️ 시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
        });
    }
}
