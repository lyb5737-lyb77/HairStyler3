
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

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
        console.log(`[AI-DEBUG] Request ID: ${Date.now()}`);
        console.log(`[AI-DEBUG] User Image Size: ${image.length}`);
        console.log(`[AI-DEBUG] Style URL: ${styleReferenceUrl}`);
        console.log(`[AI-DEBUG] Style Name: ${style}`);
        // -------------------------

        let debugText = `Generated with ${model || 'Imagen 3'}. (Simulation Mode)`;
        let aiGeneratedImageUrl: string | null = null;

        // --- VERIFY API KEY & GENERATE IMAGE/TEXT ---
        if (process.env.GEMINI_API_KEY) {
            try {
                const modelName = "gemini-2.5-flash-image"; // User requested model
                const aiModel = genAI.getGenerativeModel({ model: modelName });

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
                        let styleBuffer;
                        if (styleReferenceUrl.startsWith("http")) {
                            const response = await fetch(styleReferenceUrl);
                            styleBuffer = Buffer.from(await response.arrayBuffer());
                        } else {
                            // Local file path (e.g., /images/samples/...)
                            const publicPath = path.join(process.cwd(), 'public', styleReferenceUrl);
                            if (fs.existsSync(publicPath)) {
                                styleBuffer = fs.readFileSync(publicPath);
                            }
                        }

                        if (styleBuffer) {
                            styleImagePart = {
                                inlineData: {
                                    data: styleBuffer.toString('base64'),
                                    mimeType: "image/png" // Assuming PNG/JPG
                                }
                            };
                        }
                    } catch (err) {
                        console.warn("[AI-WARN] Failed to load style reference image:", err);
                    }
                }

                // REFACTOR: Interleaved Structure for Maximum Clarity
                const parts: any[] = [];

                // 1. User Image with Label
                parts.push({ text: "CONTEXT 1: userImagePart (Target Person)" });
                parts.push(userImagePart);

                // 2. Style Image with Label (if exists)
                if (styleImagePart) {
                    parts.push({ text: "CONTEXT 2: styleImagePart (Hairstyle Reference)" });
                    parts.push(styleImagePart);
                }

                // 3. The Instruction Prompt
                const promptText = `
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
`;
                parts.push({ text: promptText });

                const result = await aiModel.generateContent(parts);
                const response = result.response;

                // --- DEBUG: LOG API RESPONSE DETAILS ---
                console.log("[AI-DEBUG] Prompt Feedback:", response.promptFeedback);
                if (response.candidates && response.candidates.length > 0) {
                    const cand = response.candidates[0];
                    console.log("[AI-DEBUG] Finish Reason:", cand.finishReason);
                    console.log("[AI-DEBUG] Safety Ratings:", cand.safetyRatings);
                    console.log("[AI-DEBUG] Parts Count:", cand.content?.parts?.length);
                } else {
                    console.warn("[AI-DEBUG] No candidates returned!");
                }
                // ----------------------------------------

                const text = response.text();

                // Parse for Inline Image Data
                const candidates = response.candidates;
                if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
                    for (const part of candidates[0].content.parts) {
                        if ((part as any).inlineData && (part as any).inlineData.data) {
                            const mimeType = (part as any).inlineData.mimeType || "image/png";
                            aiGeneratedImageUrl = `data:${mimeType};base64,${(part as any).inlineData.data}`;
                            console.log("[AI-REAL] Image generated successfully!");

                            // Check if Output equals Input (Pass-through detection)
                            if (aiGeneratedImageUrl) {
                                const inputSize = base64Data.length;
                                const outputData = aiGeneratedImageUrl.split(",")[1];
                                const outputSize = outputData?.length || 0;

                                console.log(`[AI-DEBUG] Input Size: ${inputSize}, Output Size: ${outputSize}`);

                                if (Math.abs(inputSize - outputSize) < 100) {
                                    console.warn("[AI-WARN] Output image size is nearly identical to input. Model likely returned original image.");
                                    debugText += " (Warning: AI returned original image)";
                                }
                            }
                            break;
                        }
                    }
                }

                debugText = text;
                console.log(`[AI-REAL] ${modelName} Response (Text):`, text);

            } catch (aiError: any) {
                console.error("[AI-ERROR] Gemini Generation Failed:", aiError);
                debugText = `⚠️ AI 오류: ${aiError.message || "알 수 없는 오류"}. (시뮬레이션 모드)`;
            }
        } else {
            console.warn("[AI-WARN] No GEMINI_API_KEY found.");
            debugText = "⚠️ API 키가 감지되지 않았습니다. .env.local 파일을 확인하고 서버를 재시작해주세요.";
        }

        console.log(`[AI-MOCK] Generating style: "${style}" using model: "${model || 'Imagen 3 (Simulated)'}"`);

        // Simulate processing delay for realism (if not real image)
        if (!aiGeneratedImageUrl) {
            await new Promise(resolve => setTimeout(resolve, 2500));
        }

        // Fallback for simulation
        const simulatedResultUrl = styleReferenceUrl || "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800";

        // Final decision: Real AI Image > Simulation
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
