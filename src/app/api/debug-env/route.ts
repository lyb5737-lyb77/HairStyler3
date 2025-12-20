import { NextResponse } from "next/server";

export async function GET() {
    const geminiKey = process.env.GEMINI_API_KEY;
    const firebaseKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

    return NextResponse.json({
        geminiKeyStatus: geminiKey ? `Loaded (${geminiKey.substring(0, 5)}...)` : "MISSING",
        firebaseKeyStatus: firebaseKey ? `Loaded (${firebaseKey.substring(0, 5)}...)` : "MISSING",
        allEnvKeys: Object.keys(process.env).filter(key => !key.includes('SECRET')), // Safety check
    });
}
