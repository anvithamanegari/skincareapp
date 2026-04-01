import sql from "@/app/api/utils/sql";

// Map RevenueCat event types to subscription statuses
const ACTIVE_EVENTS = new Set([
  "INITIAL_PURCHASE",
  "RENEWAL",
  "UNCANCELLATION",
  "PRODUCT_CHANGE",
  "TRANSFER",
]);

const INACTIVE_EVENTS = new Set([
  "CANCELLATION",
  "EXPIRATION",
  "BILLING_ISSUE",
  "SUBSCRIBER_ALIAS",
]);

export const POST = async (request) => {
  // Verify the webhook secret to ensure the request is from RevenueCat
  const authHeader = request.headers.get("Authorization");
  const webhookSecret = process.env.REVENUECAT_WEBHOOK_SECRET;

  if (webhookSecret && authHeader !== webhookSecret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = body?.event;
  if (!event?.type || !event?.app_user_id) {
    return Response.json({ error: "Missing event data" }, { status: 400 });
  }

  const { type, app_user_id } = event;
  console.log(`[RevenueCat webhook] Event: ${type}, user: ${app_user_id}`);

  // Determine new subscription status
  let newStatus = null;
  if (ACTIVE_EVENTS.has(type)) {
    newStatus = "active";
  } else if (INACTIVE_EVENTS.has(type)) {
    newStatus = type === "BILLING_ISSUE" ? "past_due" : "canceled";
  } else {
    // Unknown event type — ignore
    return Response.json({ received: true });
  }

  try {
    // app_user_id is the user's DB id (set via Purchases.logIn in mobile)
    await sql`
      UPDATE auth_users
      SET subscription_status = ${newStatus},
          last_check_subscription_status_at = NOW()
      WHERE id = ${app_user_id}
    `;

    console.log(
      `[RevenueCat webhook] Updated user ${app_user_id} to status: ${newStatus}`,
    );

    return Response.json({ received: true });
  } catch (error) {
    console.error("[RevenueCat webhook] DB error:", error);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
};
