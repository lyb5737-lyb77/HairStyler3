import fs from 'fs';
import path from 'path';

export async function fetchImageBuffer(
    identifier: string,
    hostHeader?: string | null
): Promise<{ data: string; mimeType: string } | null> {
    try {
        if (!identifier) return null;

        // 1. Base64 Handling
        if (identifier.startsWith('data:')) {
            const matches = identifier.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                return {
                    mimeType: matches[1],
                    data: matches[2]
                };
            }
        }

        // 2. Absolute HTTP/HTTPS URL
        if (identifier.startsWith('http://') || identifier.startsWith('https://')) {
            console.log(`[ImageUtils] Fetching absolute URL: ${identifier}`);
            const response = await fetch(identifier);
            if (!response.ok) throw new Error(`Failed to fetch ${identifier}: ${response.statusText}`);
            const arrayBuffer = await response.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            return {
                mimeType: response.headers.get('content-type') || 'image/png',
                data: buffer.toString('base64')
            };
        }

        // 3. Relative Path - Try Local Filesystem First (Preferred for Local Dev)
        try {
            const relativePath = identifier.startsWith('/') ? identifier.slice(1) : identifier;
            const publicPath = path.join(process.cwd(), 'public', relativePath);

            if (fs.existsSync(publicPath)) {
                console.log(`[ImageUtils] Found local file: ${publicPath}`);
                const buffer = fs.readFileSync(publicPath);
                // Simple extension check for mime type
                const ext = path.extname(publicPath).toLowerCase();
                let mimeType = 'image/png';
                if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
                if (ext === '.webp') mimeType = 'image/webp';

                return {
                    mimeType,
                    data: buffer.toString('base64')
                };
            }
        } catch (fsError) {
            console.warn(`[ImageUtils] FS access failed (normal in serverless):`, fsError);
        }

        // 4. Relative Path - Fallback to Fetching via Host (For Cloud/Firebase)
        if (hostHeader) {
            const protocol = hostHeader.includes('localhost') ? 'http' : 'https';
            // Ensure proper slash handling
            const safeIdentifier = identifier.startsWith('/') ? identifier : `/${identifier}`;
            const fullUrl = `${protocol}://${hostHeader}${safeIdentifier}`;

            console.log(`[ImageUtils] Resolving relative path via fetch: ${fullUrl}`);
            try {
                const response = await fetch(fullUrl);
                if (response.ok) {
                    const arrayBuffer = await response.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);
                    return {
                        mimeType: response.headers.get('content-type') || 'image/png',
                        data: buffer.toString('base64')
                    };
                } else {
                    console.warn(`[ImageUtils] Fetch failed for ${fullUrl}: ${response.status}`);
                }
            } catch (fetchError) {
                console.warn(`[ImageUtils] Fetch error for ${fullUrl}:`, fetchError);
            }
        }

        console.error(`[ImageUtils] Image not found: ${identifier}`);
        return null;

    } catch (error) {
        console.error(`[ImageUtils] Error processing image ${identifier}:`, error);
        return null;
    }
}
