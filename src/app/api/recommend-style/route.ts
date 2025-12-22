
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { getSystemPrompt } from "@/lib/promptUtils";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { image, age, gender } = await req.json();

        console.log("[API] Recommendation Request Received");
        console.log("[API] GEMINI_API_KEY Present:", !!process.env.GEMINI_API_KEY);
        console.log("[API] SMTP_USER Present:", !!process.env.SMTP_USER);

        if (!image || !age || !gender) {
            return NextResponse.json(
                { error: "Image, Age, and Gender are required" },
                { status: 400 }
            );
        }

        let debugText = "";
        let aiGeneratedImageUrl: string | null = null;

        if (process.env.GEMINI_API_KEY) {
            try {
                const modelName = "gemini-2.5-flash-image";
                const aiModel = genAI.getGenerativeModel({ model: modelName });

                const userMimeType = image.startsWith("data:") ? image.split(";")[0].split(":")[1] : "image/png";
                const base64Data = image.split(",")[1] || image;
                const userImagePart = {
                    inlineData: {
                        data: base64Data,
                        mimeType: userMimeType
                    }
                };

                const parts: any[] = [];
                parts.push({ text: "CONTEXT: User Image for Recommendation" });
                parts.push(userImagePart);

                // Fetch and Hydrate Prompt
                let systemPrompt = await getSystemPrompt('recommendation');
                systemPrompt = systemPrompt.replace(/\[Age\]/g, age).replace(/\[Gender\]/g, gender);
                systemPrompt = systemPrompt.replace(/\[연령대\]/g, age).replace(/\[성별\]/g, gender); // Korean placeholders backup

                parts.push({ text: systemPrompt });

                const result = await aiModel.generateContent(parts);
                const response = result.response;
                const text = response.text();

                // Extract Image
                const candidates = response.candidates;
                if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
                    for (const part of candidates[0].content.parts) {
                        if ((part as any).inlineData && (part as any).inlineData.data) {
                            const mimeType = (part as any).inlineData.mimeType || "image/png";
                            aiGeneratedImageUrl = `data:${mimeType};base64,${(part as any).inlineData.data}`;
                            break;
                        }
                    }
                }

                debugText = text;

            } catch (aiError: any) {
                console.error("[AI-REC-ERROR]", aiError);
                return NextResponse.json({ error: aiError.message }, { status: 500 });
            }
        }

        return NextResponse.json({
            success: true,
            imageUrl: aiGeneratedImageUrl,
            resultText: debugText // Contains the JSON summary or reasoning
        });

    } catch (error) {
        console.error("Recommendation Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
