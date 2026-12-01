// Creates a test user doc and barber doc in Firestore
const projectId = "deskduo-c3982";

async function seed() {
  const fs = require("fs");
  const path = require("path");
  const configPath = path.join(process.env.HOME || process.env.USERPROFILE, ".config", "configstore", "firebase-tools.json");

  let accessToken;
  try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    accessToken = config.tokens?.access_token;
  } catch (e) {
    console.error("Run 'firebase login' first.");
    process.exit(1);
  }

  const headers = {
    "Authorization": `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };

  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

  // 1. Create test user doc
  const testEmail = "testbarber@deskduo.com";
  const testUid = "test-barber-001";

  const userResp = await fetch(`${baseUrl}/users?documentId=${testUid}`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      fields: {
        uid: { stringValue: testUid },
        email: { stringValue: testEmail },
        phone: { stringValue: "+15551234567" },
        display_name: { stringValue: "Test Barber" },
        role: { stringValue: "admin" },
        shop_id: { stringValue: "shop_001" },
        no_show_count: { integerValue: "0" },
        created_at: { timestampValue: new Date().toISOString() },
      },
    }),
  });

  if (userResp.ok) {
    console.log(`User doc created: ${testEmail} (uid: ${testUid})`);
  } else {
    const err = await userResp.json();
    if (err.error?.code === 409) {
      console.log("User doc already exists, skipping.");
    } else {
      console.error("User create failed:", err.error?.message);
    }
  }

  // 2. Create barber doc linked to this user
  const barberResp = await fetch(`${baseUrl}/barbers?documentId=barber-001`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      fields: {
        barber_id: { stringValue: "barber-001" },
        shop_id: { stringValue: "shop_001" },
        user_id: { stringValue: testUid },
        display_name: { stringValue: "Test Barber" },
        bio: { stringValue: "Expert in fades, lineups, and classic cuts." },
        services_offered: { arrayValue: { values: [] } },
        active: { booleanValue: true },
      },
    }),
  });

  if (barberResp.ok) {
    console.log("Barber doc created: Test Barber (barber-001)");
  } else {
    const err = await barberResp.json();
    if (err.error?.code === 409) {
      console.log("Barber doc already exists, skipping.");
    } else {
      console.error("Barber create failed:", err.error?.message);
    }
  }

  console.log("\nDone! Now go to Admin > Staff to see the barber.");
  console.log("Then go to Admin > Schedule to set their availability.");
  console.log("Then go to Admin > Services to add services.");
}

seed();
