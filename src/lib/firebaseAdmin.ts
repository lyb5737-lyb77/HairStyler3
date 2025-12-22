import "server-only";

import * as admin from "firebase-admin";

interface FirebaseAdminConfig {
    projectId: string;
    clientEmail: string;
    privateKey: string;
}

function formatPrivateKey(key: string) {
    return key.replace(/\\n/g, "\n");
}

export function createFirebaseAdminApp(params: FirebaseAdminConfig) {
    const privateKey = formatPrivateKey(params.privateKey);

    if (admin.apps.length > 0) {
        return admin.app();
    }

    const cert = admin.credential.cert({
        projectId: params.projectId,
        clientEmail: params.clientEmail,
        privateKey,
    });

    return admin.initializeApp({
        credential: cert,
        projectId: params.projectId,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
}

export async function initAdmin() {
    if (admin.apps.length > 0) {
        return admin.app();
    }

    // In a real production environment, you might use FIREBASE_SERVICE_ACCOUNT_KEY env var
    // containing the JSON content or individual vars.
    // For this context where we might not have the full service account key readily available as a file,
    // we assume the environment has GOOGLE_APPLICATION_CREDENTIALS set or we are in an environment 
    // that supports default credentials (like Firebase Functions/Hosting).

    // However, if we need to run locally with just API keys, we actually can't use Admin SDK fully without a Service Account.
    // BUT the user didn't give us a service account key file.
    // Checking if we can use 'firebase-admin' with just projectId (works in GCP environment automatically).

    // Fallback: If no service account is provided, we might rely on the environment's default credentials.
    // or just use the standard `initializeApp()` with no arguments if running on Google Cloud/Firebase.

    try {
        console.log("[FirebaseAdmin] Attempting to initialize admin app...");
        return admin.initializeApp();
    } catch (e) {
        // If we are strictly local and have no credentials, this might fail.
        // But for "Development", the user might need to set up credentials.
        // We will assume standard initialization for now.
        console.error("Firebase Admin Init Error:", e);
        return null;
    }
}

export const getDb = async () => {
    const app = await initAdmin();
    if (app) {
        return admin.firestore();
    }
    return null;
};
