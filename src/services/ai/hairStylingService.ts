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
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image, style, model: mode, styleReferenceUrl }),
        });

        if (!response.ok) throw new Error('Failed to generate style');
        const data = await response.json();
        return {
            imageUrl: data.imageUrl,
            processingTime: 0,
            description: data.debugText
        };
    } catch (error) {
        console.error("Service Error:", error);
        throw error;
    }
}

export async function generateHairColor(
    image: string,
    referenceImage: string,
    colorDescription?: string
): Promise<HairStyleResult> {
    try {
        const response = await fetch('/api/generate-color', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                image,
                styleReferenceUrl: referenceImage, // Map to unified API key
                style: colorDescription // Map to unified API key
            }),
        });

        if (!response.ok) throw new Error('Failed to generate color');
        const data = await response.json();
        return {
            imageUrl: data.imageUrl,
            processingTime: 0,
            description: data.debugText
        };
    } catch (error) {
        console.error("Service Error:", error);
        throw error;
    }
}

export async function recommendHairStyle(
    image: string,
    gender: string,
    age: string
): Promise<HairStyleResult> {
    try {
        const response = await fetch('/api/recommend-style', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image, gender, age }),
        });

        if (!response.ok) throw new Error('Failed to recommend style');
        const data = await response.json();
        return {
            imageUrl: data.imageUrl,
            processingTime: 0,
            description: data.resultText
        };
    } catch (error) {
        console.error("Service Error:", error);
        throw error;
    }
}
