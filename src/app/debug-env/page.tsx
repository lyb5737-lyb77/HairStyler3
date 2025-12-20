"use client";

export default function DebugEnvPage() {
    const config = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    };

    return (
        <div className="p-10 text-white bg-black min-h-screen font-mono">
            <h1 className="text-2xl text-red-500 mb-4">Environment Variable Debugger</h1>
            <pre className="bg-gray-800 p-4 rounded border border-gray-600">
                {JSON.stringify(
                    {
                        apiKey: config.apiKey ? `${config.apiKey.substring(0, 5)}...` : "UNDEFINED",
                        authDomain: config.authDomain ? config.authDomain : "UNDEFINED",
                        projectId: config.projectId ? config.projectId : "UNDEFINED",
                    },
                    null,
                    2
                )}
            </pre>
            <div className="mt-4">
                <p>If values are UNDEFINED:</p>
                <ul className="list-disc ml-6 text-gray-400">
                    <li>Check .env.local file location (project root)</li>
                    <li>Check variable names (must start with NEXT_PUBLIC_)</li>
                    <li>Restart dev server</li>
                </ul>
            </div>
        </div>
    );
}
