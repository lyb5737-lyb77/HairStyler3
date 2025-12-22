import { getDb, initAdmin } from "./firebaseAdmin";

// Default System Prompts (Hardcoded fallback)
const DEFAULT_PROMPTS = {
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
task: ULTRA-AGGRESSIVE HAIR COLOR CHANGE

Input 1: Target Face
Input 2: Target Hair Color

Action:
IGNORE: Completely ignore the original hair color from Input 1. Assume Input 1 has uncolored/white hair.
APPLY: Apply the exact hair color from Input 2 onto the target's hair.
MOLD: Keep the original hairstyle shape and volume exactly as is. Only change the pigment.

Strict Rules:
COLOR PRIORITY: The result must look exactly like the Hair Color in Input 2. If you must choose between "facial naturalness" and "color accuracy," prioritize COLOR ACCURACY.
SLIGHT RETOUCHING: Maintain the facial features of Input 1 as much as possible, but adjust for clear skin texture and a bright facial tone.
STYLE PRESERVATION: DO NOT change the hair length, curls, or cut. Respect and reflect the original hair shape of Input 1.
BACKGROUND: Use a studio-style background with subtle blurring to ensure the focus remains entirely on the hair color.

NO OUTPUT TEXT.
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

export type PromptType = keyof typeof DEFAULT_PROMPTS;

export async function getSystemPrompt(type: PromptType): Promise<string> {
    try {
        const adminApp = await initAdmin();
        const db = await getDb();

        if (!adminApp || !db) {
            console.warn("Firebase Admin not initialized, using default prompt.");
            return DEFAULT_PROMPTS[type];
        }

        const docRef = db.collection("system_prompts").doc(type);
        const docSnap = await docRef.get();

        if (docSnap.exists) {
            const data = docSnap.data();
            return data?.content || DEFAULT_PROMPTS[type];
        } else {
            // Create default if not exists
            try {
                await docRef.set({ content: DEFAULT_PROMPTS[type] });
            } catch (e) {
                console.warn("Failed to auto-seed prompt:", e);
            }
            return DEFAULT_PROMPTS[type];
        }
    } catch (error) {
        console.error(`Error fetching prompt for ${type}:`, error);
        return DEFAULT_PROMPTS[type];
    }
}
