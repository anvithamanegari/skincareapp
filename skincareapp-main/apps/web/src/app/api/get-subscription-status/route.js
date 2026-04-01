import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import Stripe from "stripe";
import { jwtVerify } from "jose";

async function getUserFromRequest(request) {
  // Try web session first
  const session = await auth();
  if (session?.user?.email) {
    return { email: session.user.email, id: null };
  }

  // Fall back to mobile JWT
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
      const { payload } = await jwtVerify(token, secret);
      if (payload.sub) {
        return { email: null, id: payload.sub.toString() };
      }
    } catch (jwtError) {
      console.error("JWT verification failed:", jwtError);
    }
  }

  return null;
}

export const POST = async (request) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const user = await getUserFromRequest(request);

  if (!user) {
    return Response.json({
      status: "unauthenticated",
      message: "User not logged in",
    });
  }

  try {
    const results = user.email
      ? await sql`
          SELECT subscription_status, stripe_id, last_check_subscription_status_at
          FROM auth_users
          WHERE email = ${user.email}
        `
      : await sql`
          SELECT subscription_status, stripe_id, last_check_subscription_status_at
          FROM auth_users
          WHERE id = ${user.id}
        `;

    if (!results.length) {
      return Response.json({
        status: "not_found",
        message: "User not found",
      });
    }

    const {
      subscription_status,
      stripe_id,
      last_check_subscription_status_at,
    } = results[0];

    // If we have a stripe ID but no status, or status is stale (>30 days), check with Stripe
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const isStatusStale =
      last_check_subscription_status_at &&
      new Date(last_check_subscription_status_at) < thirtyDaysAgo;

    if (stripe_id && (!subscription_status || isStatusStale)) {
      try {
        const customer = await stripe.customers.retrieve(stripe_id, {
          expand: ["subscriptions"],
        });

        if (customer?.subscriptions?.data[0]?.status) {
          const newStatus = customer.subscriptions.data[0].status;

          // Update our database with latest status from Stripe
          if (user.email) {
            await sql`
              UPDATE auth_users
              SET subscription_status = ${newStatus},
                  last_check_subscription_status_at = NOW()
              WHERE email = ${user.email}
            `;
          } else {
            await sql`
              UPDATE auth_users
              SET subscription_status = ${newStatus},
                  last_check_subscription_status_at = NOW()
              WHERE id = ${user.id}
            `;
          }

          return Response.json({
            status: newStatus,
            stripeId: stripe_id,
            hasAccess: newStatus === "active",
          });
        }
      } catch (error) {
        console.error("Error fetching from Stripe:", error);
      }
    }

    return Response.json({
      status: subscription_status || "none",
      stripeId: stripe_id,
      hasAccess: subscription_status === "active",
    });
  } catch (error) {
    console.error("Error checking subscription status:", error);
    return Response.json(
      { error: "Failed to check subscription" },
      { status: 500 },
    );
  }
};
