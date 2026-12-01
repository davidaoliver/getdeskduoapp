// Uses the Firebase token from firebase login to get access
const { execSync } = require("child_process");

// Get access token from firebase CLI
const token = execSync("npx firebase-tools login:ci --no-localhost 2>/dev/null || echo ''").toString().trim();

// Use REST API directly with the firebase auth
const projectId = "deskduo-c3982";
const email = "davidoliver820@gmail.com";

const docData = {
  fields: {
    email: { stringValue: email },
    shop_id: { stringValue: "shop_001" },
    role: { stringValue: "super_admin" },
    invited_by: { stringValue: "system" },
    created_at: { timestampValue: new Date().toISOString() },
  }
};

async function seedAdmin() {
  // Get token from firebase config
  const fs = require("fs");
  const path = require("path");
  const configPath = path.join(process.env.HOME || process.env.USERPROFILE, ".config", "configstore", "firebase-tools.json");

  let accessToken;
  try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    accessToken = config.tokens?.access_token;
  } catch (e) {
    console.error("Could not read Firebase token. Make sure you've run 'firebase login'.");
    process.exit(1);
  }

  if (!accessToken) {
    console.error("No access token found. Run 'firebase login' first.");
    process.exit(1);
  }

  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pendingStaff?documentId=${encodeURIComponent(email)}`;

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(docData),
  });

  if (resp.ok) {
    console.log(`Done — ${email} added as super_admin in pendingStaff`);
    console.log("Sign in with this email and you'll be auto-promoted.");
  } else {
    const err = await resp.json();
    // If already exists, try PATCH
    if (err.error?.code === 409) {
      console.log("Doc already exists, updating...");
      const patchUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pendingStaff/${encodeURIComponent(email)}`;
      const patchResp = await fetch(patchUrl, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(docData),
      });
      if (patchResp.ok) {
        console.log(`Done — ${email} updated as super_admin in pendingStaff`);
      } else {
        console.error("Failed:", await patchResp.json());
      }
    } else {
      console.error("Failed:", err);
    }
  }
}

seedAdmin();
