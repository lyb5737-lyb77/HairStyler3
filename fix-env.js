const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env.local');
const envTxtPath = path.join(process.cwd(), '.env.local.txt');

try {
    let targetPath = null;
    if (fs.existsSync(envPath)) {
        console.log("✅ Found .env.local");
        targetPath = envPath;
    } else if (fs.existsSync(envTxtPath)) {
        console.log("⚠️ Found .env.local.txt - Renaming to .env.local");
        fs.renameSync(envTxtPath, envPath);
        targetPath = envPath;
    } else {
        console.error("❌ .env.local not found in " + process.cwd());
        // Force create it if missing with default values to be safe? 
        // No, better to error out so we know why.
        process.exit(1);
    }

    if (targetPath) {
        // Read raw buffer to check encoding
        const buffer = fs.readFileSync(targetPath);
        console.log("Original content length:", buffer.length);

        // Convert to string, cleaning BOM
        let content = buffer.toString('utf8');
        if (content.charCodeAt(0) === 0xFEFF) {
            console.log("⚠️ Detected BOM, removing...");
            content = content.slice(1);
        }

        // Ensure lines are properly separated
        const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
        const newContent = lines.join('\n');

        // Write back as strict UTF-8
        fs.writeFileSync(targetPath, newContent, { encoding: 'utf8' });
        console.log("✅ Rewrote .env.local with strict UTF-8 (no BOM).");
        console.log("--- Content Preview ---");
        console.log(newContent);
        console.log("-----------------------");
    }
} catch (e) {
    console.error("Error fixing .env.local:", e);
}
