interface HairStyleResult {
    imageUrl: string;
    processingTime: number;
    description?: string;
}

export async function generateHairStyle(
    image: string,
    style: string,
    mode: 'FAST' | 'HIGH_QUALITY',
    styleReferenceUrl?: string
): Promise<HairStyleResult> {
    try {
        const response = await fetch('/api/generate-style', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ image, style, model: mode, styleReferenceUrl }),
        });

        if (!response.ok) {
            throw new Error('Failed to generate style');
        }

        const data = await response.json();

        // If the API returns a debug message (since we're using text model temporarily), log it
        if (data.debugText) {
            console.log("AI Debug Response:", data.debugText);
        }

        return {
            imageUrl: data.imageUrl,
            processingTime: 0,
            description: data.debugText // Pass through the AI text
        };
    } catch (error) {
        console.error("Service Error:", error);
        throw error;
    }
}
