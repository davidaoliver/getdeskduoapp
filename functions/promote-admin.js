// Promotes an existing user to super_admin by updating their Firestore user doc
// First finds the user doc by email, then patches the role

const projectId = "deskduo-c3982";
const email = "davidoliver820@gmail.com";

async function promote() {
  const fs = require("fs");
  const path = require("path");
  const configPath = path.join(process.env.HOME || process.env.USERPROFILE, ".config", "configstore", "firebase-tools.json");

  let accessToken;
  try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    accessToken = config.tokens?.access_token;
  } catch (e) {
    console.error("Could not read Firebase token. Run 'firebase login' first.");
    process.exit(1);
  }

  // Query for user doc with this email
  const queryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
  const queryResp = await fetch(queryUrl, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "users" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "email" },
            op: "EQUAL",
            value: { stringValue: email },
          },
        },
        limit: 1,
      },
    }),
  });

  const results = await queryResp.json();

  if (!results[0]?.document) {
    console.error("No user doc found for", email);
    console.log("Response:", JSON.stringify(results, null, 2));
    process.exit(1);
  }

  const docPath = results[0].document.name;
  const docUrl = `https://firestore.googleapis.com/v1/${docPath}?updateMask.fieldPaths=role&updateMask.fieldPaths=shop_id`;

  // Patch the role to super_admin
  const patchResp = await fetch(docUrl, {
    method: "PATCH",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: {
        role: { stringValue: "super_admin" },
        shop_id: { stringValue: "shop_001" },
      },
    }),
  });

  if (patchResp.ok) {
    console.log(`Done — ${email} promoted to super_admin with shop_id=shop_001`);
    console.log("Sign out and back in to see the Admin tab.");
  } else {
    console.error("Failed:", await patchResp.json());
  }
}

promote();
