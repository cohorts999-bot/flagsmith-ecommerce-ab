import { Flagsmith } from "@flagsmith/nodejs";

const environmentKey =
  process.env.VITE_FLAGSMITH_ENVIRONMENT_KEY || "LBxbmM3yfFt8H2guMPJCmt";
const apiUrl = process.env.FLAGSMITH_API_URL;
const eventsUrl = process.env.FLAGSMITH_EVENTS_URL;

const TOTAL_USERS = 240;
const flagsmith = new Flagsmith({
  environmentKey,
  ...(apiUrl ? { apiUrl } : {}),
  ...(eventsUrl ? { eventsUrl } : {}),
  enableEvents: true
});

let freeDeliveryCount = 0;
let discount8Count = 0;
let freeDeliveryConversions = 0;
let discount8Conversions = 0;

for (let i = 1; i <= TOTAL_USERS; i++) {
  const identity = `sim_test_user_${String(i).padStart(3, "0")}`;
  const expFlag = await flagsmith.getExperimentFlag("checkout_offer", identity);
  const variant = String(expFlag?.variant ?? "");

  const isFree = String(variant).toLowerCase().includes("free");
  const conversionProb = isFree ? 0.28 : 0.18;
  const converted = Math.random() < conversionProb;

  if (isFree) {
    freeDeliveryCount += 1;
    if (converted) freeDeliveryConversions += 1;
  } else {
    discount8Count += 1;
    if (converted) discount8Conversions += 1;
  }

  if (converted) {
    await flagsmith.trackEvent("purchase_completed", { identifier: identity });
  }
}

await flagsmith.close();

console.log(
  JSON.stringify(
    {
      label: "SIMULATED_TEST_TRAFFIC",
      totalUsers: TOTAL_USERS,
      discount8: { users: discount8Count, conversions: discount8Conversions },
      freeDelivery: { users: freeDeliveryCount, conversions: freeDeliveryConversions }
    },
    null,
    2
  )
);