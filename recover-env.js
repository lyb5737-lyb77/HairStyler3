const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env.local');

const correctContent = `GEMINI_API_KEY=AIzaSyCJAhZi_bFJH6l_CnFIzRrWqS6vD1ywL_w
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCqKICk83XkzL09AW0QtB6zWD7sZSvrGPQ
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=hairstyler3-b34aa.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=hairstyler3-b34aa
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=hairstyler3-b34aa.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=424921409648
NEXT_PUBLIC_FIREBASE_APP_ID=1:424921409648:web:6f89919ca32664cf16acb5`;

try {
    fs.writeFileSync(envPath, correctContent, { encoding: 'utf8' });
    console.log("✅ Successfully overwrote .env.local with correct UTF-8 content.");
} catch (e) {
    console.error("Error writing .env.local:", e);
}
