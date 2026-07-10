import crypto from "crypto";
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { clerkMiddleware, getAuth } from "@hono/clerk-auth";
import { createCheckout, getSubscription } from "@lemonsqueezy/lemonsqueezy.js";

import { db } from "@/db/drizzle";
import { setupLemon } from "@/lib/ls";
import { subscriptions } from "@/db/schema";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";

setupLemon();

const app = new Hono()
  .get("/current", clerkMiddleware(), async (c) => {
    const auth = getAuth(c);

    // console.log({ auth: auth });

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, auth.userId));

    try {
      // Fetch subscription details from Lemon Squeezy API
      const apiResponse = await fetch(
        `https://api.lemonsqueezy.com/v1/subscriptions/${subscription.subscriptionId}`,
        {
          method: "GET",
          headers: {
            Accept: "application/vnd.api+json",
            Authorization: `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
          },
        }
      );

      if (!apiResponse.ok) {
        throw new Error("Failed to fetch subscription details from API");
      }

      const apiData = await apiResponse.json();

      // Combine database data with API data if needed
      const combinedData = {
        ...subscription, // Database data
        externalDetails: apiData.data, // API response
      };

      return c.json({ data: combinedData });
    } catch (error) {
      console.error(error);
      return c.json(
        { error: "Failed to fetch external subscription data" },
        500
      );
    }

    //return c.json({ data: subscription || null });
  })

  .post("/checkout", clerkMiddleware(), async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [existing] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, auth.userId));

    if (existing?.subscriptionId) {
      const subscription = await getSubscription(existing.subscriptionId);

      const portalUrl = subscription.data?.data.attributes.urls.customer_portal;

      //const expires = Math.floor(Date.now() / 1000) + 3600; // Set expiration time 1 hour from now
      // const signature = crypto
      //   .createHmac("sha256", process.env.LEMONSQUEEZY_WEBHOOK_SECRET!)
      //   .update(`expires=${expires}&user=${subscriptions.userId}`)
      //   .digest("hex");

      // const portalUrl = `https://wealthwarden.lemonsqueezy.com/billing?expires=${expires}&test_mode=1&user=${subscriptions.userId}&signature=${signature}`;

      // console.log({
      //   subscription: subscription,
      //   portalUrl: portalUrl,
      //   data: subscription.data?.data.attributes.urls,
      // });

      if (!portalUrl) {
        return c.json({ error: "Internal error" }, 500);
      }

      return c.json({ data: portalUrl });
    }

    // console.log({
    //   LEMONSQUEEZY_STORE_ID: process.env.LEMONSQUEEZY_STORE_ID,
    //   LEMONSQUEEZY_PRODUCT_ID: process.env.LEMONSQUEEZY_PRODUCT_ID,
    //   LEMONSQUEEZY_WEBHOOK_SECRET: process.env.LEMONSQUEEZY_WEBHOOK_SECRET,
    //   NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    //   auth: auth,
    // });

    const checkout = await createCheckout(
      process.env.LEMONSQUEEZY_STORE_ID!,
      process.env.LEMONSQUEEZY_PRODUCT_ID!,
      {
        checkoutData: {
          custom: {
            user_id: auth.userId,
          },
        },
        productOptions: {
          redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL!}/`,
        },
      }
    );

    const checkoutUrl = checkout.data?.data.attributes.url;

    // console.log(checkoutUrl, checkout);

    if (!checkoutUrl) {
      return c.json({ error: "Internal error" }, 500);
    }

    return c.json({ data: checkoutUrl });
  })
  .post("/webhook", async (c) => {
    const text = await c.req.text();

    const hmac = crypto.createHmac(
      "sha256",
      process.env.LEMONSQUEEZY_WEBHOOK_SECRET!
    );

    const digest = Buffer.from(hmac.update(text).digest("hex"), "utf8");
    const signature = Buffer.from(
      c.req.header("x-signature") as string,
      "utf8"
    );

    if (!crypto.timingSafeEqual(digest, signature)) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const payload = JSON.parse(text);
    const event = payload.meta.event_name;

    const subscriptionId = payload.data.id;

    const userId = payload.meta.custom_data.user_id;
    const status = payload.data.attributes.status;

    const [existing] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.subscriptionId, subscriptionId));

    if (event === "subscription_created") {
      if (existing) {
        await db
          .update(subscriptions)
          .set({
            status,
          })
          .where(eq(subscriptions.subscriptionId, subscriptionId));
      } else {
        await db.insert(subscriptions).values({
          id: createId(),
          subscriptionId,
          userId,
          status,
        });
      }
    }

    if (event === "subscription_updated") {
      if (existing) {
        await db
          .update(subscriptions)
          .set({
            status,
          })
          .where(eq(subscriptions.subscriptionId, subscriptionId));
      } else {
        await db.insert(subscriptions).values({
          id: createId(),
          subscriptionId,
          userId,
          status,
        });
      }
    }

    if (event === "subscription_cancelled") {
      if (existing) {
        await db
          .update(subscriptions)
          .set({
            status: "cancelled", // Update status to 'cancelled'
          })
          .where(eq(subscriptions.subscriptionId, subscriptionId));

        // Additional logic (if any) when a subscription is cancelled
      } else {
        console.error("Subscription not found:", subscriptionId);
      }
    }

    // console.log({ c: c });

    return c.json({}, 200);
  });

export default app;
